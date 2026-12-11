#!/usr/bin/env node
import { analyze, analyzeSolanaToken, attempt } from './agent.js';
import { searchCoin } from './coingecko.js';
import { walletSol } from './solana.js';

function out(value) { process.stdout.write(`${JSON.stringify(value, null, 2)}\n`); }

async function main() {
  const [command = 'SOL', ...rest] = process.argv.slice(2);
  const arg = rest.join(' ').trim();
  if (command === 'token') {
    if (!arg) throw new Error('usage: solana-pulse token <SPL_MINT_ADDRESS>');
    return out(await analyzeSolanaToken(arg));
  }
  if (command === 'wallet') {
    if (!arg) throw new Error('usage: solana-pulse wallet <PUBLIC_SOLANA_ADDRESS>');
    return out(await attempt(() => walletSol(arg)));
  }
  if (command === 'search') {
    if (!arg) throw new Error('usage: solana-pulse search <QUERY>');
    return out(await attempt(async () => ({ status: 'VERIFIED', source: 'CoinGecko search', results: await searchCoin(arg) })));
  }
  const symbol = command === 'symbol' ? arg : [command, arg].filter(Boolean).join(' ');
  return out(await analyze(symbol || 'SOL'));
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
  process.stderr.write(`ERROR ${message.replace(/[A-Za-z0-9_-]{16,}/g, '[redacted]')}\n`);
  process.exitCode = 1;
});
