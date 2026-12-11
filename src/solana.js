const DEFAULT_RPC_URL = 'https://api.mainnet-beta.solana.com';
const LAMPORTS_PER_SOL = 1_000_000_000;

export async function rpc(method, params, { env = process.env, fetchImpl = fetch } = {}) {
  const url = env.SOLANA_RPC_URL || DEFAULT_RPC_URL;
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!response.ok) throw new Error(`HTTP_${response.status}`);
  const json = await response.json();
  if (json.error) throw new Error(`RPC_${json.error.code ?? 'ERROR'}`);
  return json.result;
}

export function formatUnits(raw, decimals) {
  if (raw == null || !Number.isInteger(decimals) || decimals < 0) return null;
  let value;
  try { value = BigInt(String(raw)); } catch { return null; }
  const scale = 10n ** BigInt(decimals);
  const whole = value / scale;
  const frac = (value % scale).toString().padStart(decimals, '0');
  if (!decimals) return whole.toString();
  return `${whole}.${frac}`.replace(/\.?0+$/, '');
}

export function looksLikeSolanaAddress(address) {
  return typeof address === 'string'
    && address.length >= 32
    && address.length <= 44
    && /^[1-9A-HJ-NP-Za-km-z]+$/.test(address);
}

export async function splMint(mint, options = {}) {
  if (!looksLikeSolanaAddress(mint)) {
    return { status: 'UNVERIFIED', mint, reason: 'invalid or empty Solana address shape', checkedAt: new Date().toISOString() };
  }
  const result = await rpc('getAccountInfo', [mint, { encoding: 'jsonParsed' }], options);
  const value = result?.value;
  const parsed = value?.data?.parsed;
  const info = parsed?.info ?? {};
  if (!value || parsed?.type !== 'mint') {
    return { status: 'UNVERIFIED', mint, reason: 'account is not an initialized SPL mint or cannot be read', checkedAt: new Date().toISOString() };
  }
  const decimals = Number.isInteger(info.decimals) ? info.decimals : null;
  const rawSupply = info.supply ?? null;
  const mintAuthorityActive = info.mintAuthority === null ? false : info.mintAuthority ? true : null;
  const freezeAuthorityActive = info.freezeAuthority === null ? false : info.freezeAuthority ? true : null;
  return {
    status: 'VERIFIED',
    source: 'Solana RPC getAccountInfo(jsonParsed)',
    checkedAt: new Date().toISOString(),
    mint,
    program: value.owner ?? null,
    tokenProgram: value.data?.program ?? parsed?.program ?? null,
    decimals,
    rawSupply,
    supplyUiString: decimals == null ? null : formatUnits(rawSupply, decimals),
    mintAuthority: info.mintAuthority ?? null,
    freezeAuthority: info.freezeAuthority ?? null,
    mintAuthorityActive,
    freezeAuthorityActive,
    initialized: info.isInitialized ?? null,
    risks: [
      ...(mintAuthorityActive ? ['mint_authority_active'] : []),
      ...(freezeAuthorityActive ? ['freeze_authority_active'] : []),
      ...(mintAuthorityActive == null ? ['mint_authority_UNVERIFIED'] : []),
      ...(freezeAuthorityActive == null ? ['freeze_authority_UNVERIFIED'] : []),
    ],
    notVerified: ['holder_concentration', 'liquidity', 'oracle_safety', 'program_upgrade_authority', 'historical_rug_events'],
  };
}

export async function walletSol(address, options = {}) {
  if (!looksLikeSolanaAddress(address)) {
    return { status: 'UNVERIFIED', address, reason: 'invalid or empty Solana address shape', checkedAt: new Date().toISOString() };
  }
  const result = await rpc('getBalance', [address], options);
  const lamports = result?.value;
  if (typeof lamports !== 'number') throw new Error('RPC_INVALID_BALANCE');
  return {
    status: 'VERIFIED',
    source: 'Solana RPC getBalance',
    checkedAt: new Date().toISOString(),
    address,
    lamports,
    sol: lamports / LAMPORTS_PER_SOL,
  };
}
