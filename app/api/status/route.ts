import type { NextRequest } from "next/server";
import { expendi, json } from "@/lib/expendi";

/** The Offramp's current state, straight from the Expendi status endpoint. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return json(400, { error: "Missing id" });
  const result = await expendi<Record<string, unknown>>("/status/KES", { body: { id } });
  if (!result.body.success) return json(result.status, { error: result.body.error?.message });
  return json(200, result.body.data);
}
