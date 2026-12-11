# SolanaPulse

**CoinGecko + Solana read-only research agent.** Built during the `Long Tail: AI Agents with Coingecko Data` hackathon window. It returns source-labelled market data and verified SPL token facts, and says `UNVERIFIED` instead of inventing missing results.

This is research tooling, not investment advice. It uses **no private key, no seed phrase, no wallet signing, no transactions, no payments**. Solana address arguments must be public addresses, not secrets.

## What it does

1. `symbol` / `SOL` / `SOL USDC`: query CoinGecko `search`, then `coins/markets`; output `currentPriceUsd`, `marketCapUsd`, `volume24hUsd`, `priceChange24hPercent`, source + `checkedAt`; missing values remain `null`, not zero.
2. `token <SPL_MINT_ADDRESS>`: query Solana `getAccountInfo(encoding=jsonParsed)`; output `mint`, `program`, `tokenProgram`, `decimals`, `rawSupply`, `supplyUiString`, `mintAuthority`, `freezeAuthority`, `mintAuthorityActive`, `freezeAuthorityActive`, `initialized`, `risks`, `notVerified`.
   - `mintAuthorityActive=true` only when a non-null mint authority is returned.
   - `freezeAuthorityActive=true` only when a non-null freeze authority is returned.
   - `mintAuthorityActive=false` only when `mintAuthority=null`.
   - `UNVERIFIED`, not “safe”, when data cannot be read.
   - It does **not** claim holder concentration, liquidity, oracle safety, historical rug events, program upgrade authority, or profitability unless separately verified.
   - Optional `COINGECKO_API_KEY`, when present, also attempts CoinGecko onchain `GET /onchain/networks/solana/tokens/<mint>`. The key is sent only in `x-cg-demo-api-key`, never printed. If absent or rejected, `coingeckoOnchain=UNVERIFIED`; Solana checks still work.
3. `wallet <PUBLIC_SOLANA_ADDRESS>`: query `getBalance`, output `lamports`, `sol`, `checkedAt`, `source`. Read-only.
4. `search <QUERY>`: query CoinGecko `search`, output matching coins. No recommendation to buy.

## Requirements

- Node.js `>=20`.
- Network access for live CoinGecko + Solana RPC; tests run offline with injected `fetch`.
- No dependencies to install.

## Setup

```sh
cp .env.example .env
# optional: export COINGECKO_API_KEY=...
# optional: export COINGECKO_API_BASE=https://api.coingecko.com/api/v3
# optional: export SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

Environment variables are read at process start. `.env` loading is intentionally not automatic; export variables in your shell or process manager. Do not commit `.env`. Do not paste private keys or seed phrases into `SOLANA_RPC_URL`; use a trusted read-only RPC endpoint. The endpoint itself is not printed.

## Commands

```sh
node src/cli.js SOL
node src/cli.js SOL USDC
node src/cli.js symbol SOL
node src/cli.js search Solana
node src/cli.js token EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v   # USDC mint, read-only
node src/cli.js wallet <PUBLIC_SOLANA_ADDRESS>
npm test
npm run demo
```

Examples outputs are real observations at `checkedAt`; market prices and supply change. No fabricated results are stored.

## Programmatic API

```js
import { analyzeSymbol } from './src/coingecko.js';
import { splMint, walletSol } from './src/solana.js';
import { analyzeSolanaToken } from './src/agent.js';

const market = await analyzeSymbol('SOL');
const token = await analyzeSolanaToken('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
const wallet = await walletSol('<PUBLIC_SOLANA_ADDRESS>');
```

## Source + attribution

- Market data: **CoinGecko**, `https://www.coingecko.com`, `Powered by CoinGecko`. Use CoinGecko attribution wherever output is shown; check current attribution requirements.
- On-chain reads: **Solana RPC** `getAccountInfo`, `getBalance`, `getTokenSupply`-compatible account parsing. Actual output depends on RPC availability and rate limits.
- Project for Superteam `Long Tail`, track `AI Agents`, skills `Backend`, `Blockchain`, `Other`. **No fabricated results.**
- `CoinGecko` `Solana` `MCP`-compatible agent pattern: this CLI can be wrapped in an MCP tool without changing `src/agent.js`, but no MCP server is included.

## Honest limits

- `UNVERIFIED` means not checked / not proven / rate-limited / not returned / insufficient data; it does not mean safe or zero.
- `PARTIAL` means Solana checks verified but optional CoinGecko checks are not.
- No holder-concentration, liquidity, `OFAC`, `sanctions`, `KYC`, payout, tax, legal, `Russia`, wallet `region`, sponsor `funds`, or matching checks are performed.
- No auto-submission, no contacts, no external messages, no wallet signing, no payment, no registration.
