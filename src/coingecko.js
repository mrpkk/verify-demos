const DEFAULT_API_BASE = 'https://api.coingecko.com/api/v3';

export function checkedAt() {
  return new Date().toISOString();
}

export async function fetchJson(url, options = {}, fetchImpl = fetch) {
  const response = await fetchImpl(url, options);
  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }
  return response.json();
}

export function apiBase(env = process.env) {
  return (env.COINGECKO_API_BASE || DEFAULT_API_BASE).replace(/\/$/, '');
}

export function requestOptions(env = process.env) {
  const key = env.COINGECKO_API_KEY || '';
  return key ? { headers: { 'x-cg-demo-api-key': key } } : {};
}

export async function searchCoin(query, { env = process.env, fetchImpl = fetch } = {}) {
  const url = `${apiBase(env)}/search?query=${encodeURIComponent(query)}`;
  const json = await fetchJson(url, requestOptions(env), fetchImpl);
  return Array.isArray(json.coins) ? json.coins : [];
}

export async function market(id, { env = process.env, fetchImpl = fetch } = {}) {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    ids: id,
    order: 'market_cap_desc',
    per_page: '1',
    page: '1',
    sparkline: 'false',
    price_change_percentage: '24h',
  });
  const json = await fetchJson(`${apiBase(env)}/coins/markets?${params}`, requestOptions(env), fetchImpl);
  const row = Array.isArray(json) ? json[0] : null;
  if (!row) return null;
  return {
    id: row.id ?? null,
    symbol: row.symbol ?? null,
    name: row.name ?? null,
    currentPriceUsd: row.current_price ?? null,
    marketCapUsd: row.market_cap ?? null,
    volume24hUsd: row.total_volume ?? null,
    priceChange24hPercent: row.price_change_percentage_24h ?? null,
    lastUpdated: row.last_updated ?? null,
  };
}

export async function onchainSolanaToken(mint, { env = process.env, fetchImpl = fetch } = {}) {
  const url = `${apiBase(env)}/onchain/networks/solana/tokens/${encodeURIComponent(mint)}`;
  const json = await fetchJson(url, requestOptions(env), fetchImpl);
  const attributes = json?.data?.attributes ?? {};
  return {
    name: attributes.name ?? null,
    symbol: attributes.symbol ?? null,
    priceUsd: attributes.price_usd ?? null,
    marketCapUsd: attributes.market_cap_usd ?? null,
    volume24hUsd: attributes.volume_usd?.h24 ?? attributes.volume_usd_24h ?? null,
    totalSupply: attributes.total_supply ?? null,
    rawAvailable: Object.keys(attributes).length > 0,
  };
}

export async function analyzeSymbol(symbol, options = {}) {
  const query = String(symbol || '').trim();
  if (!query) return { status: 'UNVERIFIED', reason: 'empty query', checkedAt: checkedAt() };
  const coins = await searchCoin(query, options);
  const wanted = query.toLowerCase();
  const exact = coins.find((c) => (c.symbol || '').toLowerCase() === wanted)
    || coins.find((c) => (c.id || '').toLowerCase() === wanted)
    || coins.find((c) => (c.name || '').toLowerCase() === wanted)
    || coins[0];
  if (!exact?.id) return { status: 'UNVERIFIED', reason: 'no matching CoinGecko coin', checkedAt: checkedAt() };
  const data = await market(exact.id, options);
  return {
    status: data ? 'VERIFIED' : 'UNVERIFIED',
    source: 'CoinGecko',
    sourceUrl: 'https://www.coingecko.com',
    checkedAt: checkedAt(),
    query,
    match: { id: exact.id, symbol: exact.symbol ?? null, name: exact.name ?? null },
    market: data,
    disclaimer: 'Public market data is not investment advice; missing fields are UNVERIFIED, not zero.',
  };
}
