// OWNER: funnel agent. Replace this stub.
import type { Env } from "../env";
import { json } from "../env";
export async function handleCapture(_req: Request, _env: Env, _ctx: ExecutionContext): Promise<Response> {
  return json({ ok: false, error: "not_implemented" }, 501);
}
