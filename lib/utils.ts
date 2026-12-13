import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * shadcn convention: `cn` merges Tailwind classes. Installed with shadcn
 * init; kept here as the single class-combining helper.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Generate a short, url-safe id (used for optimistic keys, not persistence). */
export function shortId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/**
 * Fractional position between two sorted positions (kanban ordering).
 * position 0 (start) uses 0.5; between a<b => (a+b)/2.
 */
export function betweenPosition(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0.5;
  if (a === null) return b! / 2;
  if (b === null) return a! + 0.5;
  return (a + b) / 2;
}
