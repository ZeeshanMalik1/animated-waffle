import { describe, expect, it } from "vitest";
import {
  assertCan,
  type ResourceRef,
  type SessionUser,
  type Verb,
} from "@/lib/authz";
import { AppError, ForbiddenError, NotFoundError } from "@/lib/errors";

const user = (role: string, extra: Partial<SessionUser> = {}): SessionUser => ({
  id: "user-1",
  email: "a@b.c",
  orgId: "org-1",
  orgRole: role,
  ...extra,
});

const res = (over: Partial<ResourceRef> = {}): ResourceRef => ({
  type: "project",
  orgId: "org-1",
  ...over,
});

describe("assertCan — org-level matrix", () => {
  it.each([
    ["owner", "manage_settings"],
    ["admin", "invite"],
    ["admin", "manage_channel"],
    ["member", "read"],
    ["guest", "read"],
  ])("%s can %s an org-scope resource", (role, verb) => {
    expect(() =>
      assertCan(user(role), verb as Verb, res())
    ).not.toThrow();
  });

  it("admin cannot manage_settings", () => {
    expect(() => assertCan(user("admin"), "manage_settings", res())).toThrow(
      ForbiddenError
    );
  });

  it("member cannot invite", () => {
    expect(() => assertCan(user("member"), "invite", res())).toThrow(
      ForbiddenError
    );
  });

  it("guest cannot create in a team scope", () => {
    expect(() =>
      assertCan(user("guest"), "create", res({ teamId: "team-1" }))
    ).toThrow(ForbiddenError);
  });
});

describe("assertCan — resource-level rules", () => {
  it("owner can update a private doc they own", () => {
    expect(() =>
      assertCan(
        user("owner"),
        "update",
        res({ visibility: "private", ownerId: "user-9" })
      )
    ).not.toThrow();
  });

  it("creator can update their own resource", () => {
    expect(() =>
      assertCan(
        user("member", { id: "user-1" }),
        "update",
        res({ creatorId: "user-1" })
      )
    ).not.toThrow();
  });

  it("a shared guest can read a private doc", () => {
    expect(() =>
      assertCan(
        user("guest", { id: "g1" }),
        "read",
        res({ visibility: "private", sharedWith: ["g1"] })
      )
    ).not.toThrow();
  });

  it("an unshared user cannot read a private doc", () => {
    expect(() =>
      assertCan(
        user("member", { id: "other" }),
        "read",
        res({ visibility: "private", ownerId: "user-1" })
      )
    ).toThrow(ForbiddenError);
  });

  it("rsvp requires participation or admin", () => {
    expect(() =>
      assertCan(user("member"), "rsvp", res({ inScope: true }))
    ).not.toThrow();
    expect(() =>
      assertCan(user("member"), "rsvp", res({ inScope: false }))
    ).toThrow(ForbiddenError);
  });
});

describe("assertCan — cross-org isolation", () => {
  it("any verb on another org's resource → NotFoundError", () => {
    const u = user("owner");
    for (const verb of ["read", "update", "delete"] as Verb[]) {
      expect(() => assertCan(u, verb, res({ orgId: "org-2" }))).toThrow(
        NotFoundError
      );
    }
  });

  it("no session → Unauthorized", () => {
    expect(() => assertCan(null, "read", res())).toThrow(AppError);
  });
});
