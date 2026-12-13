import { z } from "zod";

/**
 * Org-domain Zod validators (conventions.md: one schema per resource op,
 * shared between Server Actions and Route Handlers).
 */
export const objectId = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "must be a valid id"
);

export const orgSlug = z
  .string()
  .min(3)
  .max(40)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "lowercase letters, numbers, single dashes"
  );

export const createOrgSchema = z.object({
  name: z.string().min(2).max(80),
  slug: orgSlug,
  description: z.string().max(500).default(""),
});

export const updateOrgSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(500).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export const changeRoleSchema = z.object({
  userId: objectId,
  role: z.enum(["admin", "member", "guest"]),
});

export const inviteUserSchema = z.object({
  email: z.string().email().max(200),
  role: z.enum(["admin", "member", "guest"]).default("member"),
});

export type CreateOrgInput = z.infer<typeof createOrgSchema>;
export type UpdateOrgInput = z.infer<typeof updateOrgSchema>;
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;
export type InviteUserInput = z.infer<typeof inviteUserSchema>;
