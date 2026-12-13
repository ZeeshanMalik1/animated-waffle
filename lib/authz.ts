import { ForbiddenError, NotFoundError, UnauthorizedError } from "@/lib/errors";

/**
 * Centralized authorization (P1-T08). Two guards, both server-side:
 *  - requireOrg(): session must have an active membership in the active org.
 *  - assertCan(user, verb, resource): role + resource rules.
 * Hiding UI is never the enforcement.
 *
 * The verb→capability matrix lives in docs/architecture/authorization.md;
 * this module is its single code chokepoint.
 */

export const RANK: Record<string, number> = {
  owner: 5,
  admin: 4,
  team_lead: 3,
  member: 2,
  guest: 1,
};

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  /** Active organization id (resolved via the org switcher / membership). */
  orgId?: string | null;
  /** Org-scoped role within the active org (null when not a member). */
  orgRole?: string | null;
  /** Optional team role (team_lead) — Phase 2. */
  teamLeadOfTeamIds?: string[];
}

export type Verb =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "assign"
  | "invite"
  | "manage_channel"
  | "manage_docs"
  | "manage_events"
  | "manage_settings"
  | "rsvp";

export interface ResourceRef {
  type: string; // e.g. "project", "document", "channel", "event"
  orgId: string;
  teamId?: string | null;
  projectId?: string | null;
  ownerId?: string | null;
  creatorId?: string | null;
  visibility?: "org" | "team" | "project" | "private";
  /** User ids explicitly granted access (e.g. document sharedWith). */
  sharedWith?: string[];
  /** Whether the user is a member of a private channel / participant. */
  inScope?: boolean;
}

/**
 * Guard 1: the session must resolve to an active membership of `orgId`.
 * Returns the resolved { id, role } for the caller's use, or throws.
 */
export function requireOrg(
  user: Pick<SessionUser, "id" | "orgRole" | "orgId"> | null | undefined,
  orgId: string
): { userId: string; role: string } {
  if (!user || !user.id) throw new UnauthorizedError("Sign in to continue");
  if (user.orgId !== orgId) {
    // Different org entirely → NOT_FOUND (no leak of the resource's shape).
    throw new NotFoundError();
  }
  const role = user.orgRole ?? "guest";
  return { userId: user.id, role };
}

function rankOf(role: string | null | undefined): number {
  return role ? (RANK[role] ?? 1) : 0;
}

/**
 * Guard 2: role + resource-level check. Throws ForbiddenError / NotFoundError.
 * `user.orgId` must equal `resource.orgId` (cross-org isolation).
 */
export function assertCan(
  user: SessionUser | null | undefined,
  verb: Verb,
  resource: ResourceRef
): void {
  if (!user || !user.orgId) throw new UnauthorizedError("Sign in to continue");
  if (user.orgId !== resource.orgId) {
    throw new NotFoundError(); // cross-org: treat as not found
  }

  const myRank = rankOf(user.orgRole);
  const isAdminOrAbove = myRank >= RANK.admin!;
  const isOwnerOrAbove = myRank >= RANK.owner!;
  const isTeamLead =
    myRank >= RANK.team_lead! ||
    (resource.teamId != null &&
      user.teamLeadOfTeamIds?.includes(resource.teamId) === true);
  const isMemberOrAbove = myRank >= RANK.member!;

  switch (verb) {
    case "read":
      // org-scope visibility: any member of the org.
      if (resource.visibility === "org" || resource.visibility === undefined) {
        if (!isMemberOrAbove && user.orgRole !== "guest")
          throw new ForbiddenError();
      }
      if (resource.visibility === "team") {
        if (!isTeamLead && !isMemberOrAbove && !resource.inScope)
          throw new ForbiddenError();
      }
      if (resource.visibility === "private") {
        const allowed =
          isOwnerOrAbove ||
          user.id === resource.ownerId ||
          user.id === resource.creatorId ||
          resource.sharedWith?.includes(user.id) === true ||
          resource.inScope === true;
        if (!allowed) throw new ForbiddenError();
      }
      // project visibility is handled by the caller via resource.inScope.
      if (resource.visibility === "project" && !resource.inScope && !isAdminOrAbove)
        throw new ForbiddenError();
      return;

    case "create":
      // Creating within a scope you can read.
      assertCan(user, "read", { ...resource, visibility: "org" });
      if (resource.teamId && !isTeamLead && !isAdminOrAbove)
        throw new ForbiddenError();
      return;

    case "update":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      if (isTeamLead && resource.teamId) return;
      if (user.id === resource.ownerId || user.id === resource.creatorId) return;
      throw new ForbiddenError();

    case "delete":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      if (isTeamLead && resource.teamId) return;
      if (user.id === resource.ownerId || user.id === resource.creatorId)
        return;
      throw new ForbiddenError();

    case "assign":
      if (isOwnerOrAbove || isAdminOrAbove || isTeamLead) return;
      throw new ForbiddenError();

    case "invite":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      throw new ForbiddenError();

    case "manage_settings":
      if (isOwnerOrAbove) return;
      throw new ForbiddenError();

    case "manage_channel":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      if (user.id === resource.creatorId) return;
      if (isTeamLead && resource.teamId) return;
      throw new ForbiddenError();

    case "manage_docs":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      if (user.id === resource.ownerId || user.id === resource.creatorId) return;
      if (isTeamLead && resource.teamId) return;
      throw new ForbiddenError();

    case "manage_events":
      if (isOwnerOrAbove || isAdminOrAbove) return;
      if (user.id === resource.creatorId || user.id === resource.ownerId) return;
      if (isTeamLead && resource.teamId) return;
      throw new ForbiddenError();

    case "rsvp":
      if (resource.inScope === true) return; // is a participant
      if (isOwnerOrAbove || isAdminOrAbove) return;
      throw new ForbiddenError();

    default:
      throw new ForbiddenError("Unknown operation");
  }
}
