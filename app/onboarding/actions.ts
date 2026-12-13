"use server";

import { revalidatePath } from "next/cache";
import { createOrg } from "@/features/orgs/services";
import { getCurrentUser } from "@/lib/auth/session";
import { toAppError } from "@/lib/errors";
import { z } from "zod";

const createOrgInput = z.object({
  name: z.string().min(2).max(80),
  slug: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase letters, numbers, single dashes"),
  description: z.string().max(500).default(""),
});

export type CreateOrgActionResult =
  | { ok: true; data: { slug: string } }
  | { ok: false; error: { code: string; message: string } };

/**
 * Server Action (P1-T11): create the caller's organization and make them
 * owner. The caller's app profile is ensured by getCurrentUser().
 */
export async function createOrgAction(
  input: unknown
): Promise<CreateOrgActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return {
        ok: false,
        error: { code: "UNAUTHENTICATED", message: "Sign in to continue" },
      };
    }

    const parsed = createOrgInput.parse(input);
    const org = await createOrg(user, parsed);

    revalidatePath("/", "layout");
    return { ok: true, data: { slug: org.slug } };
  } catch (err) {
    const appErr = toAppError(err);
    return { ok: false, error: { code: appErr.code, message: appErr.message } };
  }
}
