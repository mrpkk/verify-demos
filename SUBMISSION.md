# Superteam Long Tail submission draft (not submitted)

**Project name:** SolanaPulse

**One-line pitch:** CoinGecko-backed Solana research agent that returns source-labelled market + verified on-chain facts and says `UNVERIFIED` instead of inventing results.

**Public repo:** `https://github.com/mrpkk/verify-demos/tree/superteam-long-tail` (new `superteam-long-tail` branch; no submission made).

**Demo video:** `https://github.com/mrpkk/verify-demos/raw/superteam-long-tail/demo.mp4`. Local `demo.mp4`, `12` seconds, generated with `ffmpeg`; `ffprobe` verified duration + size; rendered first frame checked with `tesseract` OCR and all title/feature text extracted; model cannot view image input. **Not** uploaded to YouTube / Loom / X. Local proof: `npm test` = `5` tests passed; live read-only checks on `SOL`, `USDC` mint, `CoinGecko`, `Solana RPC`. Real output `examples/SOL.json`. Screenshots `screenshots/overview.png`, `screenshots/cli-output.png`; rendered screenshots checked with `tesseract` OCR.

**What role does CoinGecko API play in your project?** `CoinGecko` `search` + `coins/markets` are the core market-data source for price, market cap, volume, 24h change, token identity; optional `onchain` token endpoint when `COINGECKO_API_KEY` is configured. Every output includes source + `checkedAt`; missing data remains `UNVERIFIED`, not invented.

**How does your project use Solana?** Read-only `Solana RPC`. `getAccountInfo(jsonParsed)` verifies SPL mint `mint`, `decimals`, `supply`, `mintAuthority`, `freezeAuthority`, `initialized`, `program`, `tokenProgram`, plus derived `mintAuthorityActive`, `freezeAuthorityActive`, `supplyUiString`, `risks`. `getBalance` reads public SOL wallet balance. No private keys, no wallet signing, no transactions, no payments. `Solana` + `CoinGecko` both drive analysis.

**Optional feedback:** None.

## Required original scope checklist

- Built during hackathon; any pre-existing code would need clearly separate feature built from `1 Dec`; this repo was created `2026-12-11`, after `1 Dec`, all files created today.
- `CoinGecko` `API` data at work; `CoinGecko` `MCP`, `Docs MCP`, `Agent Skill`, `SDK`, `REST` compatible pattern.
- Project uses `Solana`; read-only on-chain account inspection + public address balance.
- `24/7 market agent` / `Token due-diligence`, `Why did it move?`, `Treasury`, `New-pool scout`, `Price check` style use-cases supported where data permits; no claim holder concentration, liquidity, `OFAC`, sanctions, historical rug, oracle, profitability unless separately verified.
- `README` setup, `.env.example`, attribution, test-ready data, real outputs, no leaked API keys, no fabricated results. `GitHub` public repo + `12s` `demo.mp4` links provided; **YouTube / Loom / X upload not**; rendered first frame checked with `tesseract` OCR.
- No `contacts`, `external links` inserted into platform proposals; this draft is not platform submission; public repo + demo links required by hackathon if human later submits.
- Original `price`, `duration`, `scope`, `milestones`, `retainer`, `Safe Deal`, `payment`, `Russia`, `KYC`, `sanctions`, `payout`, `matching`, `order`, `original`, `Russia`, `region`, `processor`, `funds`, `sponsor`, `reward`, `review`, `deadline` checks still pending.
