# Partner demo: cash out with the Expendi Partner API and Privy

A minimal partner app where the user never installs a wallet. They sign in with an email code, Privy gives them an embedded wallet on Base, and they sign the USDC transfer in Privy's window in the browser. They type an amount of Kenyan shillings and a mobile number, and get exactly that amount on M-Pesa.

For the same flow with the user's own wallet (MetaMask, Rabby, WalletConnect…), see [api-intergration-example](https://github.com/DennohKim/api-intergration-example), which uses Reown.

## How it works

1. **Sign in:** Privy email login. A Base wallet is created on first login (`app/providers.tsx`).
2. **Price:** the browser calls `POST /api/rate`. This app's server calls the Partner API's `POST /exchange-rate` with `payout_amount`, and `GET /account` for the Deposit Address.
3. **Sign and send:** `useSendTransaction` from Privy signs a USDC `transfer` of exactly `deposit_usdc` to the Deposit Address, client-side in the user's embedded wallet. The price is fetched in the same click, so the amount always matches the current rate.
4. **Pay:** after Base confirms the transfer, `POST /api/pay` calls the Partner API's `POST /pay/KES` with:
   - `amount`;
   - the transaction hash;
   - `refund_address` set to the user's Privy wallet, so a failed payout goes back to them;
   - the hash as `Idempotency-Key`.
5. **Track:** `GET /api/status` polls `POST /status/KES` until the payout is `completed` or `refunded`.

The Partner API key lives only on the server (`lib/expendi.ts`); the browser never sees it. Privy never sees it either.

## Run it

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm dev                     # http://localhost:3000
```

| Variable | What it is |
| --- | --- |
| `EXPENDI_API_URL` | The Partner API, `https://api.expendi.app/partner/v1` |
| `EXPENDI_API_KEY` | A Partner key from [partner.expendi.app](https://partner.expendi.app): `exp_test_…` or `exp_live_…` |
| `NEXT_PUBLIC_PRIVY_APP_ID` | Your Privy app id. Add this app's URL to the Privy app's allowed origins |
| `NEXT_PUBLIC_PRIVY_SPONSOR_GAS` | `true` makes Privy pay gas for the transfer. Turn on gas sponsorship for Base in the Privy dashboard first |
| `NEXT_PUBLIC_BASE_RPC_URL` | Optional Base RPC for balances and receipts |

## Funding the wallet

Click the wallet address to copy it, then send USDC on Base to it. Without gas sponsorship the wallet also needs a little ETH on Base to pay gas for the transfer.

With an `exp_live_` key this moves real money.
