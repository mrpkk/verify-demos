import { analyzeSymbol, checkedAt, onchainSolanaToken } from './coingecko.js';
import { splMint } from './solana.js';

export async function attempt(fn) {
  try { return await fn(); } catch (error) {
    return { status: 'UNVERIFIED', reason: error instanceof Error ? error.message : 'UNKNOWN_ERROR' };
  }
}

export async function analyzeSolanaToken(mint, options = {}) {
  const env = options.env ?? process.env;
  const [solana, coingeckoOnchain] = await Promise.all([
    attempt(() => splMint(mint, options)),
    env.COINGECKO_API_KEY
      ? attempt(() => onchainSolanaToken(mint, options))
      : Promise.resolve({ status: 'UNVERIFIED', reason: 'COINGECKO_API_KEY not configured; no key printed or required for Solana RPC checks' }),
  ]);
  return {
    status: solana.status === 'VERIFIED' ? 'PARTIAL' : 'UNVERIFIED',
    source: ['Solana RPC', 'CoinGecko'],
    checkedAt: checkedAt(),
    mint,
    solana,
    coingeckoOnchain,
    honestRefusal: 'Do not invent price, supply, holder, liquidity, safety, or profitability claims. Missing fields are UNVERIFIED.',
  };
}

export async function analyze(symbol, options = {}) {
  return attempt(() => analyzeSymbol(symbol, options));
}
