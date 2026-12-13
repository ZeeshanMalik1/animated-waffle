/**
 * Typed application errors (P1-T01, conventions.md). Services throw these;
 * handlers map them to the stable error envelope. Never `throw new Error`
 * from a service — use one of these so `code` is a fixed vocabulary.
 */

export type ErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL";

export interface ErrorEnvelope {
  error: { code: ErrorCode; message: string; detail?: unknown };
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly detail?: unknown;

  constructor(code: ErrorCode, message: string, status = 400, detail?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.detail = detail;
  }

  toEnvelope(): ErrorEnvelope {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.detail !== undefined ? { detail: this.detail } : {}),
      },
    };
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super("UNAUTHENTICATED", message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to do this") {
    super("FORBIDDEN", message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super("NOT_FOUND", message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid input", fieldErrors?: Record<string, string[]>) {
    super("VALIDATION", message, 422, fieldErrors);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict with the current state") {
    super("CONFLICT", message, 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests", retryAfterSec?: number) {
    super("RATE_LIMITED", message, 429, { retryAfterSec });
  }
}

export class InternalError extends AppError {
  constructor(message = "Something went wrong", detail?: unknown) {
    super("INTERNAL", message, 500, detail);
  }
}

/** Map any thrown value to an AppError (unknowns → InternalError, no leak). */
export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  const message = err instanceof Error ? err.message : String(err);
  return new InternalError("Something went wrong", { cause: message });
}
