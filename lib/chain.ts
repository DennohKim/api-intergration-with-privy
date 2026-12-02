import { createPublicClient, http, type Address } from "viem";
import { base } from "viem/chains";

/** Native USDC on Base. */
export const USDC_ADDRESS: Address = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

/** Reads balances and waits for receipts; signing goes through the Privy wallet. */
export const baseClient = createPublicClient({
  chain: base,
  transport: http(process.env.NEXT_PUBLIC_BASE_RPC_URL || undefined),
});
