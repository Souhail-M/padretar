import { ConvexError } from "convex/values";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The text of an error the server meant the user to read.
 *
 * Convex production redacts plain `Error` messages to "Server Error", so every
 * deliberate refusal is thrown as a ConvexError, whose string travels in
 * `.data` (its `.message` carries request ids and a stack). Anything else is
 * a genuine crash: show the caller's fallback, never the raw text.
 */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ConvexError && typeof error.data === "string" ? error.data : fallback;
}
