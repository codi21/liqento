export type Token = {
  decimals: number
  mint: string
  symbol: string
}

export const SOL: Token = { decimals: 9, mint: 'So11111111111111111111111111111111111111112', symbol: 'SOL' }
export const USDC: Token = { decimals: 6, mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC' }
export const USDT: Token = { decimals: 6, mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', symbol: 'USDT' }

export const KNOWN_TOKENS: Record<string, Token> = Object.fromEntries([SOL, USDC, USDT].map((t) => [t.mint, t]))

// Kept back when paying with SOL so the wallet can still pay network fees and rent.
export const SOL_FEE_RESERVE = 0.01

/** "1.5" with 6 decimals -> "1500000". Returns null for anything that is not a positive amount. */
export function toBaseUnits(amount: string, decimals: number): string | null {
  const match = amount
    .trim()
    .replace(',', '.')
    .match(/^(\d*)(?:\.(\d*))?$/)
  if (!match || (!match[1] && !match[2])) {
    return null
  }
  const fraction = (match[2] ?? '').slice(0, decimals).padEnd(decimals, '0')
  const units = BigInt(`${match[1] || '0'}${fraction}`)
  return units > 0n ? units.toString() : null
}

export function fromBaseUnits(units: string | number | bigint, decimals: number): number {
  return Number(units) / 10 ** decimals
}

export function formatAmount(value: number, maxDecimals = 4): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: value >= 1000 ? 2 : maxDecimals })
}

export function formatUsd(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '—'
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`
  }
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`
}

export function formatPct(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '—'
  }
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
}
