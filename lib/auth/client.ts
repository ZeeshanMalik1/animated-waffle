import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client-side helpers (P1-T11).
 * Used by login/register/profile forms in Client Components.
 */
export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined,
});

export const { useSession, signIn, signUp, signOut } = authClient;
