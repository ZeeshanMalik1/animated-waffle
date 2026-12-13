import {
  db,
} from "@/lib/db/connection";
import { Types } from "mongoose";
import { Org, type OrgModel } from "@/lib/db/models/organization";
import {
  Membership,
  type MembershipModel,
  ORG_ROLES,
} from "@/lib/db/models/membership";
import { User, type UserModel } from "@/lib/db/models/user";
import { assertCan, type ResourceRef, type SessionUser } from "@/lib/authz";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import {
  createOrgSchema,
  updateOrgSchema,
  changeRoleSchema,
  inviteUserSchema,
  type CreateOrgInput,
  type UpdateOrgInput,
  type ChangeRoleInput,
  type InviteUserInput,
} from "./validators";

/**
 * Organizations + membership service (P1-T05 / P1-T08).
 * This module is the *only* importer of the Org/Membership models.
 * Every method is org-scoped and runs the two authz guards.
 */

function ensureDB() {
  return db();
}

async function slugExists(slug: string, exceptId?: string) {
  await ensureDB();
  const q: Record<string, unknown> = { slug };
  if (exceptId) q._id = { $ne: exceptId };
  const found = await Org.findOne(q).lean();
  return found ? found._id : null;
}

/**
 * Create an organization and make the caller its owner.
 * Returns the new org. The caller's User profile must already exist
 * (created on signup); if not, a clear NotFound is returned.
 */
export async function createOrg(
  caller: SessionUser,
  input: CreateOrgInput
): Promise<OrgModel> {
  const parsed = createOrgSchema.parse(input);
  await ensureDB();

  // The caller must have a profile row.
  const me = await User.findOne({
    email: caller.email,
  }).lean() as UserModel & { _id: import("mongoose").Types.ObjectId };
  if (!me) throw new NotFoundError("Your profile was not found");

  if (await slugExists(parsed.slug)) {
    throw new ConflictError("An organization with that slug already exists");
  }

  const org = await Org.create({
    ...parsed,
    ownerId: me._id,
  });

  await Membership.create({
    orgId: org._id,
    userId: me._id,
    role: "owner",
    status: "active",
    joinedAt: new Date(),
  });

  return org;
}

/** Fetch an org by slug + verify the caller is a member. */
export async function getOrg(
  caller: SessionUser,
  slug: string
): Promise<OrgModel> {
  await ensureDB();
  const org = await Org.findOne({ slug }).lean();
  if (!org) throw new NotFoundError("Organization not found");
  assertCan(caller, "read", toRef(org));
  return org;
}

export function toRef(org: OrgModel): ResourceRef {
  return { type: "organization", orgId: org._id.toString() };
}

/** Update an org's profile. Owner only (manage_settings). */
export async function updateOrg(
  caller: SessionUser,
  slug: string,
  input: UpdateOrgInput
): Promise<OrgModel> {
  const org = await getOrg(caller, slug);
  const parsed = updateOrgSchema.parse(input);
  assertCan(caller, "manage_settings", toRef(org));

  await ensureDB();
  const updated = await Org.findByIdAndUpdate(org._id, { $set: parsed }, {
    new: true,
  }).lean();
  if (!updated) throw new NotFoundError();
  return updated;
}

/** List the caller's active memberships. */
export async function myOrgs(caller: SessionUser) {
  await ensureDB();
  const rows = await Membership.find({
    userId: caller.id,
    status: "active",
  })
    .sort({ createdAt: -1 })
    .lean();
  const orgs = await Org.find({ _id: { $in: rows.map((r) => r.orgId) } }).lean();
  const byId = new Map(orgs.map((o) => [o._id.toString(), o]));
  return rows.map((r) => ({
    org: byId.get(r.orgId.toString()),
    role: r.role,
  }));
}

/** Invite a user by email. Admin/owner only. Creates an `invited` membership. */
export async function inviteUser(
  caller: SessionUser,
  slug: string,
  input: InviteUserInput
): Promise<MembershipModel> {
  const org = await getOrg(caller, slug);
  const parsed = inviteUserSchema.parse(input);
  assertCan(caller, "invite", toRef(org));

  await ensureDB();
  const invitee = await User.findOne({ email: parsed.email.toLowerCase() })
    .lean();
  if (!invitee) {
    throw new ValidationError(
      "Invite failed",
      { email: ["No member account with this email"] }
    );
  }

  const existing = await Membership.findOne({
    orgId: org._id,
    userId: invitee._id,
  });
  if (existing && existing.status === "active") {
    throw new ConflictError("User is already a member of this organization");
  }
  if (existing) {
    existing.role = parsed.role;
    existing.status = "invited";
    existing.invitedBy = new Types.ObjectId(caller.id);
    await existing.save();
    return existing;
  }

  const created = await Membership.create({
    orgId: org._id,
    userId: invitee._id,
    role: parsed.role,
    status: "invited",
    invitedBy: caller.id,
  });
  return created;
}

/** Change a member's role. Owner/admin; the last owner cannot be demoted. */
export async function changeRole(
  caller: SessionUser,
  slug: string,
  input: ChangeRoleInput
): Promise<MembershipModel> {
  const org = await getOrg(caller, slug);
  const parsed = changeRoleSchema.parse(input);
  assertCan(caller, "invite", toRef(org)); // invite ⊇ role management

  await ensureDB();
  const target = await Membership.findOne({
    orgId: org._id,
    userId: parsed.userId,
  }).lean();
  if (!target) throw new NotFoundError("Member not found");

  // The org must keep at least one active owner.
  if (target.role === "owner") {
    const ownerCount = await Membership.countDocuments({
      orgId: org._id,
      role: "owner",
      status: "active",
    });
    if (ownerCount <= 1) {
      throw new ConflictError("An organization needs at least one owner");
    }
  }

  const updated = await Membership.updateOne(
    { _id: target._id, orgId: org._id },
    { role: parsed.role, status: "active" }
  );
  if (updated.matchedCount === 0) throw new NotFoundError();
  return { ...target, role: parsed.role } as MembershipModel;
}

/** Remove a member (or cancel an invite). Admin/owner; cannot remove self-owner. */
export async function removeMember(
  caller: SessionUser,
  slug: string,
  userId: string
): Promise<void> {
  const org = await getOrg(caller, slug);
  assertCan(caller, "invite", toRef(org));

  await ensureDB();
  const target = await Membership.findOne({
    orgId: org._id,
    userId,
  }).lean();
  if (!target) throw new NotFoundError("Member not found");
  if (target.role === "owner" && target.userId.equals(new Types.ObjectId(caller.id))) {
    throw new ForbiddenError("You cannot remove yourself as the last owner");
  }
  await Membership.updateOne(
    { _id: target._id, orgId: org._id },
    { status: "left" }
  );
}

export { ORG_ROLES };
