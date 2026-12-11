import test from 'node:test';
import assert from 'node:assert/strict';
import { formatUnits, splMint } from '../src/solana.js';

test('formatUnits preserves raw integer units', () => {
  assert.equal(formatUnits('8566311109888147', 6), '8566311109.888147');
  assert.equal(formatUnits('1', 9), '0.000000001');
  assert.equal(formatUnits('1000000000', 9), '1');
  assert.equal(formatUnits('not-number', 6), null);
});

test('splMint reads verified mint facts without inventing safety', async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      result: {
        value: {
          owner: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          data: {
            program: 'spl-token',
            parsed: {
              type: 'mint',
              info: { decimals: 6, supply: '8566311109888147', mintAuthority: 'A', freezeAuthority: null, isInitialized: true },
            },
          },
        },
      },
    }),
  });
  const result = await splMint('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', { fetchImpl });
  assert.equal(result.status, 'VERIFIED');
  assert.equal(result.supplyUiString, '8566311109.888147');
  assert.equal(result.mintAuthorityActive, true);
  assert.equal(result.freezeAuthorityActive, false);
  assert.ok(result.risks.includes('mint_authority_active'));
  assert.ok(result.notVerified.includes('holder_concentration'));
});

test('splMint returns UNVERIFIED for non-mint accounts', async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ result: { value: null } }) });
  const result = await splMint('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', { fetchImpl });
  assert.equal(result.status, 'UNVERIFIED');
});
