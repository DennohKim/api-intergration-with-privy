import { expendi, json } from "@/lib/expendi";

interface Account {
  deposit_address: string | null;
  environment: string;
  partner_fee_bps: number;
}

interface Rate {
  exchange_rate: number;
  payout_amount: number;
  deposit_usdc: string;
  platform_fee_usdc: string;
  partner_fee_usdc: string;
}

/** Today's USDC → KES rate, for showing balances in shillings. */
export async function GET() {
  const rate = await expendi<Pick<Rate, "exchange_rate">>("/exchange-rate", { body: { currency_code: "KES" } });
  if (!rate.body.success || !rate.body.data) return json(rate.status, { error: rate.body.error?.message });
  return json(200, { exchange_rate: rate.body.data.exchange_rate });
}

/** The USDC to send for an exact KES payout, and where to send it. */
export async function POST(request: Request) {
  const { amount } = (await request.json().catch(() => ({}))) as { amount?: number };
  if (!Number.isInteger(amount) || (amount ?? 0) <= 0)
    return json(400, { error: "Enter a whole number of shillings" });
  const [rate, account] = await Promise.all([
    expendi<Rate>("/exchange-rate", { body: { currency_code: "KES", payout_amount: amount } }),
    expendi<Account>("/account", { method: "GET" }),
  ]);
  if (!rate.body.success) return json(rate.status, { error: rate.body.error?.message, code: rate.body.error?.code });
  if (!account.body.success || !account.body.data?.deposit_address)
    return json(account.status, { error: account.body.error?.message ?? "No Deposit Address" });
  return json(200, { ...rate.body.data, deposit_address: account.body.data.deposit_address });
}
