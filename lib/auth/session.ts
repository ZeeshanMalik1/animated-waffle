import { headers, cookies } from "next/headers";
import { auth } from "./auth";
import { db } from "@/lib/db/connection";
import { User } from "@/lib/db/models/user";
import { Membership, type OrgRole } from "@/lib/db/models/membership";
import type { SessionUser } from "@/lib/authz";
import { UnauthorizedError } from "@/lib/errors";

/**
 * Session → app-user resolution (P1-T07).
 *
 * The session comes from Better Auth; the active organization comes from
 * the `soc.active_org` cookie (set by the org switcher) with a fallback to
 * the first active membership. `SessionUser.id` is OUR user ObjectId —
 * every domain reference in the schema points at this id, not at Better
 * Auth's user id.
 */
export const ACTIVE_ORG_COOKIE = "soc.active_org";

export interface AppSession extends SessionUser {
  /** Better Auth user id (identity system of record). */
  authUserId: string;
}

/**
 * Resolve the current app user + active org. Returns null when there is no
 * session or no active membership (e.g. fresh signup before joining an org).
 */
export async function getCurrentUser(): Promise<AppSession | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.session || !session.user) return null;

  const authUserId: string = session.user.id;
  const email = String(session.user.email ?? "");
  if (!email) return null;

  // Join to our profile (ADR-003). Create it lazily if missing (first
  // login after signup in a different flow, or pre-hook data).
  let profile = await User.findOne({ authUserId }).lean();
  if (!profile) {
    profile = await User.findOne({ email: email.toLowerCase() }).lean();
  }
  if (!profile) {
    const created = await User.create({
      authUserId,
      email: email.toLowerCase(),
      name:
        typeof session.user.name === "string" && session.user.name
          ? session.user.name
          : email.split("@")[0] || "Member",
    });
    profile = await created.toObject();
  }
  const userId = profile._id.toString();

  // Active org: cookie if it names a membership the user holds, else the
  // most recent active membership.
  const activeMembership = await resolveActiveOrg(userId);
  if (!activeMembership) {
    return {
      id: userId,
      email,
      name: profile.name,
      authUserId,
      orgId: null,
      orgRole: null,
    };
  }

  return {
    id: userId,
    email,
    name: profile.name,
    authUserId,
    orgId: activeMembership.orgId.toString(),
    orgRole: activeMembership.role as string,
  };
}

/** Require a signed-in app user; 401 (UNAUTHENTICATED) otherwise. */
export function requireUser(
  user: AppSession | null | undefined
): AppSession {
  if (!user) throw new UnauthorizedError();
  return user;
}

async function resolveActiveOrg(userId: string) {
  await db();
  const myActive = await Membership.find({
    userId,
    status: "active",
  }).sort({ joinedAt: -1, createdAt: -1 });

  if (myActive.length === 0) return null;

  const store = await cookies();
  const wanted = store.get(ACTIVE_ORG_COOKIE)?.value;
  if (wanted) {
    const match = myActive.find((m) => m.orgId.toString() === wanted);
    if (match) return match;
  }
  return myActive[0] ?? null;
}

export type { OrgRole };
