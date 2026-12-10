import { VersionedTransaction } from '@solana/web3.js'
import { Buffer } from 'buffer'
import { AppConfig } from '@/constants/app-config'

export type JupiterQuote = {
  inAmount: string
  inputMint: string
  otherAmountThreshold: string
  outAmount: string
  outputMint: string
  priceImpactPct: string
  routePlan: { swapInfo: { label: string } }[]
  slippageBps: number
}

async function jupiter<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${AppConfig.jupiterUrl}${path}`, init)
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.error ?? `Jupiter request failed (${response.status})`)
  }
  return body as T
}

export function getQuote({ amount, inputMint, outputMint }: { amount: string; inputMint: string; outputMint: string }) {
  const params = new URLSearchParams({ amount, inputMint, outputMint, slippageBps: String(AppConfig.slippageBps) })
  return jupiter<JupiterQuote>(`/quote?${params}`)
}

/** Builds the swap transaction for a quote. Nothing is sent: the wallet still has to sign it. */
export async function buildSwapTransaction({ quote, userPublicKey }: { quote: JupiterQuote; userPublicKey: string }) {
  const swap = await jupiter<{ lastValidBlockHeight: number; simulationError: unknown; swapTransaction: string }>(
    '/swap',
    {
      body: JSON.stringify({ dynamicComputeUnitLimit: true, quoteResponse: quote, userPublicKey }),
      headers: { 'content-type': 'application/json' },
      method: 'POST',
    },
  )
  return {
    lastValidBlockHeight: swap.lastValidBlockHeight,
    transaction: VersionedTransaction.deserialize(new Uint8Array(Buffer.from(swap.swapTransaction, 'base64'))),
  }
}

export function routeLabel(quote: JupiterQuote) {
  return [...new Set(quote.routePlan.map((step) => step.swapInfo.label))].join(' → ')
}
