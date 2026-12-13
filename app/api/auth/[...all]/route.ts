import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";

/**
 * Better Auth Next.js adapter (P1-T06). All auth routes live under
 * /api/auth/**: sign-in, sign-up, sign-out, get-session,
 * request-password-reset, verify-email, ...
 * The catch-all [all] segment supplies the subpath; the base path is the
 * default "/api/auth". The client calls these via `better-auth/client`.
 */
export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(auth);
