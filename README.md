# LIQENTO

**Onchain finance, without the complexity.**

LIQENTO is an Android app for people who want to hold digital dollars, crypto or tokenized
stocks on Solana without learning DeFi first. You pick what you want to hold, LIQENTO shows
you which market it trusts and why, using CoinGecko data, and you sign once in your own wallet.

Built for the CoinGecko × Superteam "Long Tail" hackathon, Seeker Mobile Apps track.

**Download the APK:** https://github.com/codi21/liqento/releases/latest/download/liqento.apk

The app runs on Solana **mainnet**: Jupiter and tokenized stocks (xStocks) do not exist on
devnet. Try it with small amounts. You need a Mobile Wallet Adapter wallet installed
(Seed Vault Wallet on Seeker, Phantom or Solflare on any Android phone).

## What you can do

- **Three worlds in one flow.** Digital dollars (USDC), crypto (SOL) and tokenized stocks
  such as NVDAx or SPYx, all bought the same way.
- **Why this pool.** Every market gets a 0 to 100 score with its breakdown on screen:
  liquidity depth, trading activity, price stability and track record.
- **The score decides.** When the best market for an asset scores under 50, LIQENTO stops
  you before signing, names the weakest factor and asks you to confirm.
- **"If you had put $100 in 30 days ago."** The real 30-day price history, shown as money
  instead of a chart you have to interpret, including the worst moment.
- **Market hours for tokenized stocks.** The app tells you when the US stock market is
  closed and the token can drift from the stock price.
- **Guardian.** Watches the markets you used for stablecoin depegs, liquidity drops and
  sharp moves. Each alert has an **Exit** button that sells the position back to digital
  dollars with one signature.
- **Portfolio.** Everything in your wallet valued in dollars, a Sell button per asset, and a
  history of every operation, including the ones that are still pending or failed.
- **Simple and Advanced modes.** Simple hides the DeFi vocabulary. Advanced shows minimum
  received, price impact, slippage, route and pool details.

## How the CoinGecko API is used

The app never calls CoinGecko directly. The backend holds the API key and exposes a small
API; every screen that shows market data carries the CoinGecko attribution.

| Feature | CoinGecko endpoint |
|---|---|
| Pool ranking and "Why this pool" score | `/onchain/networks/solana/tokens/{mint}/pools` |
| Guardian alerts on the pools you used | `/onchain/networks/solana/pools/{address}` |
| Portfolio valuation by mint address | `/onchain/simple/networks/solana/token_price/{mints}` |
| Tokenized stocks list | `/coins/markets?category=xstocks-ecosystem` |
| Solana mint address of each tokenized stock | `/coins/{id}` (`platforms.solana`) |
| "$100 thirty days ago" simulator | `/coins/{id}/market_chart?days=30` |
| Crypto prices in Markets | `/coins/markets` |

The score is computed only from CoinGecko data (`backend/src/pools.mjs`):

| Factor | Weight | Source |
|---|---|---|
| Deep liquidity | 30 | `reserve_in_usd` |
| Trading activity | 30 | `volume_usd.h24` over liquidity |
| Price stability | 25 | `price_change_percentage.h24` |
| Track record | 15 | `pool_created_at` |

Only tokenized stocks for which CoinGecko reports a Solana mint address are listed, so the
app cannot offer an asset that does not exist onchain.

## How Solana Mobile is used

- Built from the official Solana Mobile Expo template (`expo-web3js-minimal`).
- **Mobile Wallet Adapter** for connect, and for sign-and-send on every operation. On a
  Seeker this goes through Seed Vault. The app never sees a private key.
- Swaps are real mainnet transactions built with the Jupiter Swap API and signed by the
  user's wallet. The app always requests a fresh quote right before signing.
- After signing, the app confirms the transaction onchain and reports the true outcome:
  confirmed, failed or still pending, with a link to the explorer and haptic feedback.
- Wallet balances are read from both the Token and Token-2022 programs (xStocks use
  Token-2022).

## Project layout

- `app/` — Expo + React Native app.
- `backend/` — one AWS Lambda in Node with no dependencies. Holds the CoinGecko key, caches
  responses and ranks pools.
- `infra/` — Terraform for the backend (Lambda + Function URL, inside the AWS free tier).

## Setup

Requirements: Node 22, Java 17 and the Android SDK for the app; Terraform and an AWS
account for the backend.

### Backend

Run the unit tests:

```sh
node --test backend/test/api.test.mjs
```

Create `infra/terraform.tfvars`:

```hcl
aws_profile       = "your-aws-profile"
coingecko_api_key = "your-coingecko-key"
coingecko_plan    = "pro" # or "demo" for a Demo key
```

Deploy:

```sh
cd infra
terraform init
terraform apply
```

### App

```sh
cd app
cp .env.example .env    # set EXPO_PUBLIC_API_URL to the Lambda Function URL
npm ci
npx expo run:android    # needs a development build, Expo Go does not work
```

`EXPO_PUBLIC_RPC_URL` is optional and defaults to the public Solana mainnet RPC.

### Release APK

`.github/workflows/android.yml` builds a release APK on every push to `main` and attaches it
to a GitHub Release on every `v*` tag. It reads `EXPO_PUBLIC_API_URL` and
`EXPO_PUBLIC_RPC_URL` from the repository variables.

## Known limits

- Push notifications for Guardian are not implemented: alerts show inside the app.
- The app buys and sells the asset through Jupiter's best route. Depositing into the
  scored pool to earn fees is not automated yet.
- Market hours do not account for US market holidays.

Market data provided by [CoinGecko](https://www.coingecko.com).
