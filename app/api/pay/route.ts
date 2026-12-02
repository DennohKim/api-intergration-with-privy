import { expendi, json } from "@/lib/expendi";

interface PayRequest {
  amount: number;
  transactionHash: string;
  phone: string;
  network: string;
  refundAddress: string;
}

/** Pays exactly `amount` KES from the user's Deposit; refunds go back to the wallet that paid. */
export async function POST(request: Request) {
  const input = (await request.json().catch(() => ({}))) as Partial<PayRequest>;
  if (!input.transactionHash || !input.amount || !input.phone || !input.network || !input.refundAddress)
    return json(400, { error: "Missing payment details" });
  const result = await expendi<Record<string, unknown>>("/pay/KES", {
    idempotencyKey: input.transactionHash,
    body: {
      amount: input.amount,
      transaction_hash: input.transactionHash,
      type: "MOBILE",
      shortcode: input.phone,
      mobile_network: input.network,
      refund_address: input.refundAddress,
      reference: `demo-${input.transactionHash.slice(2, 14)}`,
    },
  });
  if (!result.body.success)
    return json(result.status, {
      error: result.body.error?.message,
      code: result.body.error?.code,
      details: result.body.error?.details,
    });
  return json(200, result.body.data);
}
