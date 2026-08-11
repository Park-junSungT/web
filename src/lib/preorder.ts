/*
 * Shared shape for the pre-order form's action state.
 *
 * This lives outside `app/actions.ts` on purpose: a `"use server"` module may
 * only export async functions, so the initial-state constant cannot sit
 * alongside the action itself.
 */
export type PreorderState =
  | { status: "idle" }
  | { status: "success"; email: string }
  | { status: "error"; message: string };

export const PREORDER_INITIAL_STATE: PreorderState = { status: "idle" };
