// CoinGecko client. The API key never leaves the backend.
const KEY = process.env.COINGECKO_API_KEY ?? "";
const PRO = process.env.COINGECKO_PLAN === "pro";
const BASE = PRO ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
const KEY_HEADER = PRO ? "x-cg-pro-api-key" : "x-cg-demo-api-key";

// In-memory cache, survives while the Lambda container stays warm.
// Keeps us inside the CoinGecko rate limit without needing a database.
const cache = new Map();

export async function cg(path, params = {}, ttlSeconds = 60) {
  const qs = new URLSearchParams(params).toString();
  const url = `${BASE}${path}${qs ? `?${qs}` : ""}`;
  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) return hit.data;

  const res = await fetch(url, { headers: { accept: "application/json", [KEY_HEADER]: KEY } });
  if (!res.ok) {
    // Serve stale data rather than failing when CoinGecko rate-limits us.
    if (hit) return hit.data;
    const err = new Error(`CoinGecko ${res.status} on ${path}`);
    err.status = res.status === 429 ? 429 : 502;
    throw err;
  }
  const data = await res.json();
  cache.set(url, { data, expires: Date.now() + ttlSeconds * 1000 });
  return data;
}
