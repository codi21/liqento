import { cg } from "./coingecko.mjs";
import { CATEGORIES, NETWORK, alertsFor, poolByAddress, scoredPoolsForToken, strategies, tokenizedAssets, topPools } from "./pools.mjs";

const ATTRIBUTION = { source: "CoinGecko", url: "https://www.coingecko.com" };

const json = (statusCode, body) => ({
  statusCode,
  headers: { "content-type": "application/json", "cache-control": "public, max-age=30" },
  body: JSON.stringify(statusCode < 400 ? { ...body, attribution: ATTRIBUTION } : body),
});

const list = (v) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);

const routes = [
  // Markets: prices for the Markets tab. `ids` or `category` are CoinGecko ids.
  ["GET", /^\/markets$/, async (q) => {
    const params = { vs_currency: "usd", per_page: 50, sparkline: true, price_change_percentage: "24h,7d" };
    if (q.ids) params.ids = list(q.ids).join(",");
    if (q.category) params.category = q.category;
    return { coins: await cg("/coins/markets", params, 60) };
  }],
  ["GET", /^\/markets\/([a-z0-9-]+)\/chart$/, async (q, [id]) => {
    const days = ["1", "7", "30", "90", "365"].includes(q.days) ? q.days : "7";
    return { id, days, ...(await cg(`/coins/${id}/market_chart`, { vs_currency: "usd", days }, 300)) };
  }],
  // Prices by mint address, used to value wallet balances in Portfolio.
  ["GET", /^\/prices$/, async (q) => {
    const mints = list(q.mints);
    if (!mints.length) return { prices: {} };
    const data = await cg(`/onchain/simple/networks/${NETWORK}/token_price/${mints.join(",")}`, {}, 30);
    return { prices: data.data?.attributes?.token_prices ?? {} };
  }],
  ["GET", /^\/pools$/, async (q) => ({ pools: await topPools(Number(q.page) || 1) })],
  ["GET", /^\/pools\/([1-9A-HJ-NP-Za-km-z]{32,44})$/, async (_q, [address]) => ({ pool: await poolByAddress(address) })],
  ["GET", /^\/categories$/, async () => ({
    categories: Object.entries(CATEGORIES).map(([id, { title, summary, risks }]) => ({ id, title, summary, risks })),
  })],
  ["GET", /^\/strategies\/([a-z-]+)$/, async (_q, [id]) => {
    const result = await strategies(id);
    if (!result) throw Object.assign(new Error("Unknown category"), { status: 404 });
    return { strategy: result };
  }],
  ["GET", /^\/tokenized$/, async () => ({ assets: await tokenizedAssets() })],
  ["GET", /^\/tokens\/([1-9A-HJ-NP-Za-km-z]{32,44})\/pools$/, async (_q, [mint]) => ({ pools: await scoredPoolsForToken(mint) })],
  // Guardian: alerts for the pools where the user has positions.
  ["GET", /^\/guardian$/, async (q) => {
    const pools = await Promise.all(list(q.pools).slice(0, 10).map(poolByAddress));
    return { alerts: pools.flatMap(alertsFor) };
  }],
];

export async function handler(event) {
  const method = event.requestContext?.http?.method ?? "GET";
  const path = (event.rawPath ?? "/").replace(/\/+$/, "") || "/";
  const query = event.queryStringParameters ?? {};
  if (path === "/") return json(200, { name: "liqento-api", ok: true });

  for (const [m, pattern, run] of routes) {
    const match = m === method && path.match(pattern);
    if (!match) continue;
    try {
      return json(200, await run(query, match.slice(1)));
    } catch (err) {
      console.error(path, err);
      return json(err.status ?? 500, { error: err.status ? err.message : "Internal error" });
    }
  }
  return json(404, { error: "Not found" });
}
