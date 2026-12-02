/**
 * Server-only client for the Expendi Partner API. The API key never leaves
 * the server: the browser talks to this app's /api routes, as it would to a
 * real partner's backend.
 */
import "server-only";

const baseUrl = process.env.EXPENDI_API_URL ?? "http://localhost:3001/partner/v1";
const apiKey = process.env.EXPENDI_API_KEY ?? "";

export interface ExpendiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code?: string; message: string; details?: Record<string, unknown> };
}

export async function expendi<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown; idempotencyKey?: string } = {},
): Promise<{ status: number; body: ExpendiEnvelope<T> }> {
  if (!apiKey) {
    return {
      status: 500,
      body: { success: false, error: { code: "NOT_CONFIGURED", message: "EXPENDI_API_KEY is not set" } },
    };
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method: init.method ?? "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
      ...(init.idempotencyKey ? { "Idempotency-Key": init.idempotencyKey } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({
    success: false,
    error: { message: `Expendi answered ${response.status}` },
  }))) as ExpendiEnvelope<T>;
  return { status: response.status, body };
}

export const json = (status: number, body: unknown) => Response.json(body, { status });
