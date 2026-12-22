import type { ActionResult } from "@/lib/validation";

/**
 * Calls a server action from the browser and always resolves. The actions
 * report their own failures, but the call itself rejects when the server cannot
 * be reached or was just redeployed; unhandled, that replaces the whole page
 * with the error screen.
 */
export async function runAction(call: Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await call;
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not reach the server. Please try again, and reload the page if it keeps failing." };
  }
}
