# LIQENTO

Onchain finance, without the complexity.

Android app for the CoinGecko × Superteam "Long Tail" hackathon (Seeker Mobile Apps track).
Pick what you want to hold (digital dollars, crypto or tokenized stocks), see why LIQENTO
suggests a market using CoinGecko data, and sign once with your own wallet.

Work in progress. Full setup guide, screenshots and APK link will be added before submission.

- `app/` — Expo + React Native app, built from the official Solana Mobile template (Mobile Wallet Adapter).
- `backend/` — AWS Lambda that holds the CoinGecko API key and ranks pools. Run tests with `node --test backend/test/api.test.mjs`.
- `infra/` — Terraform for the backend.
