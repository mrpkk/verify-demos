import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSymbol } from '../src/coingecko.js';

test('analyzeSymbol returns source-labelled real fields and leaves missing fields null', async () => {
  const fetchImpl = async (url) => {
    if (String(url).includes('/search')) {
      return { ok: true, json: async () => ({ coins: [{ id: 'solana', symbol: 'sol', name: 'Solana' }] }) };
    }
    return { ok: true, json: async () => ([{ id: 'solana', symbol: 'sol', name: 'Solana', current_price: 57.12 }]) };
  };
  const result = await analyzeSymbol('SOL', { fetchImpl });
  assert.equal(result.status, 'VERIFIED');
  assert.equal(result.source, 'CoinGecko');
  assert.equal(result.match.id, 'solana');
  assert.equal(result.market.currentPriceUsd, 57.12);
  assert.equal(result.market.marketCapUsd, null);
  assert.equal(result.market.volume24hUsd, null);
});

test('analyzeSymbol refuses no matching coin', async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ coins: [] }) });
  const result = await analyzeSymbol('not-a-real-coin', { fetchImpl });
  assert.equal(result.status, 'UNVERIFIED');
});
