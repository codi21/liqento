import { useQuery } from '@tanstack/react-query'
import { AppConfig } from '@/constants/app-config'

// Shapes returned by the LIQENTO backend (backend/src). All market data comes from CoinGecko.

export type ScoreFactor = {
  detail: string
  id: 'activity' | 'age' | 'depth' | 'stability'
  label: string
  value: number
  weight: number
}

export type Pool = {
  address: string
  aprPct: number | null
  baseMint: string
  dex: string | null
  factors: ScoreFactor[]
  feePct: number | null
  liquidityUsd: number | null
  name: string
  priceChange24hPct: number | null
  priceUsd: number | null
  quoteMint: string
  score: number
  volume24hUsd: number | null
}

export type Strategy = {
  id: string
  pools: Pool[]
  risks: string[]
  summary: string
  title: string
}

export type TokenizedAsset = {
  change24hPct: number | null
  id: string
  image: string
  issuer: string
  mint: string
  name: string
  priceUsd: number
  symbol: string
}

export type MarketCoin = {
  current_price: number
  id: string
  image: string
  name: string
  price_change_percentage_24h: number | null
  symbol: string
}

export type GuardianAlert = {
  code: 'depeg' | 'low-liquidity' | 'volatility'
  level: 'critical' | 'warning'
  message: string
  pool: string
}

async function api<T>(path: string): Promise<T> {
  if (!AppConfig.apiUrl) {
    throw new Error('EXPO_PUBLIC_API_URL is not set')
  }
  const response = await fetch(`${AppConfig.apiUrl}${path}`)
  const body = await response.json()
  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed (${response.status})`)
  }
  return body as T
}

export function useStrategy(id: string, enabled = true) {
  return useQuery({
    enabled,
    queryFn: () => api<{ strategy: Strategy }>(`/strategies/${id}`).then((r) => r.strategy),
    queryKey: ['strategy', id],
  })
}

export function useTokenPools(mint: string, enabled = true) {
  return useQuery({
    enabled,
    queryFn: () => api<{ pools: Pool[] }>(`/tokens/${mint}/pools`).then((r) => r.pools),
    queryKey: ['token-pools', mint],
  })
}

export function useTokenizedAssets() {
  return useQuery({
    queryFn: () => api<{ assets: TokenizedAsset[] }>('/tokenized').then((r) => r.assets),
    queryKey: ['tokenized'],
  })
}

export function useMarkets() {
  return useQuery({
    queryFn: () => api<{ coins: MarketCoin[] }>('/markets').then((r) => r.coins),
    queryKey: ['markets'],
  })
}

/** USD prices by mint address. */
export function usePrices(mints: string[]) {
  const key = [...mints].sort().join(',')
  return useQuery({
    enabled: mints.length > 0,
    queryFn: () =>
      api<{ prices: Record<string, string> }>(`/prices?mints=${key}`).then((r) =>
        Object.fromEntries(Object.entries(r.prices).map(([mint, price]) => [mint, Number(price)])),
      ),
    queryKey: ['prices', key],
    refetchInterval: 60_000,
  })
}

export function useGuardian(pools: string[]) {
  const key = [...new Set(pools)].sort().join(',')
  return useQuery({
    enabled: key.length > 0,
    queryFn: () => api<{ alerts: GuardianAlert[] }>(`/guardian?pools=${key}`).then((r) => r.alerts),
    queryKey: ['guardian', key],
    refetchInterval: 120_000,
  })
}

/** Hourly USD prices for the last 30 days, oldest first. `id` is a CoinGecko coin id. */
export function usePriceHistory(id: string | undefined) {
  return useQuery({
    enabled: !!id,
    queryFn: () =>
      api<{ prices: [number, number][] }>(`/markets/${id}/chart?days=30`).then((r) =>
        r.prices.map(([, price]) => price),
      ),
    queryKey: ['price-history', id],
    staleTime: 300_000,
  })
}
