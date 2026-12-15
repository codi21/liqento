import { PublicKey } from '@solana/web3.js'
import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { Stack, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native'
import { AppModeToggle } from '@/components/app-mode'
import { appStyles, colors } from '@/constants/app-styles'
import { PoolScoreCard } from '@/features/invest/pool-score-card'
import { SwapPanel } from '@/features/invest/swap-panel'
import { WhatIfCard } from '@/features/invest/what-if-card'
import { Pool, useStrategy, useTokenPools } from '@/lib/api'
import { isUsMarketOpen } from '@/lib/market-hours'
import { SOL, Token, USDC } from '@/lib/tokens'
import { formatError } from '@/utils/format-error'

// What the user ends up holding for each category, and what they can pay with.
// `coin` is the CoinGecko id used for the 30-day history; a dollar has no story to tell there.
const CATEGORY_TARGETS: Record<string, { coin?: string; out: Token; payOptions: Token[] }> = {
  'crypto-income': { coin: 'solana', out: SOL, payOptions: [USDC] },
  'digital-dollar': { out: USDC, payOptions: [SOL] },
}

const LOW_SCORE = 50

/** The pool score decides whether we ask the user to think twice before signing. */
function riskNoteFor(pools: Pool[] | undefined) {
  if (!pools) {
    return null
  }
  const best = pools[0]
  if (!best) {
    return 'No market for this asset passes our liquidity checks right now. You may get a worse price than expected.'
  }
  if (best.score >= LOW_SCORE) {
    return null
  }
  const weakest = [...best.factors].sort((a, b) => a.value - b.value)[0]
  return `The best market for this asset scores ${best.score}/100. Weakest point: ${weakest.label.toLowerCase()} (${weakest.detail}).`
}

const TOKENIZED_RISKS = [
  'Price follows the underlying stock',
  'Issuer risk',
  'Lower liquidity when the stock market is closed',
  'Smart contract',
]

export default function InvestScreen() {
  const params = useLocalSearchParams<{ coin?: string; id: string; issuer?: string; name?: string; symbol?: string }>()
  const category = CATEGORY_TARGETS[params.id]
  const { connection } = useMobileWallet()

  const strategy = useStrategy(params.id, !!category)
  const tokenPools = useTokenPools(params.id, !category)
  // Tokenized assets are not in our token list, so read their decimals from the mint account.
  const decimals = useQuery({
    enabled: !category,
    queryFn: async () => {
      const info = await connection.getParsedAccountInfo(new PublicKey(params.id))
      const data = info.value?.data
      if (!data || !('parsed' in data)) {
        throw new Error('This token was not found on Solana')
      }
      return data.parsed.info.decimals as number
    },
    queryKey: ['mint-decimals', params.id],
    staleTime: Infinity,
  })

  const title = category ? (strategy.data?.title ?? '') : (params.name ?? params.symbol ?? 'Tokenized asset')
  const summary = category
    ? strategy.data?.summary
    : `${params.symbol} is a token issued by ${params.issuer ?? 'its issuer'} that tracks the stock price.`
  const risks = category ? strategy.data?.risks : TOKENIZED_RISKS
  const pools = category ? strategy.data?.pools : tokenPools.data
  const out: Token | null = category
    ? category.out
    : decimals.data !== undefined
      ? { decimals: decimals.data, mint: params.id, symbol: params.symbol ?? 'TOKEN' }
      : null
  const error = strategy.error ?? tokenPools.error ?? decimals.error
  const bestPool = pools?.[0]
  const coin = category ? category.coin : params.coin
  const isMarketOpen = isUsMarketOpen()

  return (
    <ScrollView contentContainerStyle={appStyles.scroll} keyboardShouldPersistTaps="handled" style={appStyles.screen}>
      <Stack.Screen options={{ title }} />
      <AppModeToggle />
      {summary ? <Text style={appStyles.text}>{summary}</Text> : null}
      {category ? null : (
        <View style={[styles.market, { backgroundColor: isMarketOpen ? colors.successSoft : colors.warningSoft }]}>
          <Text style={{ color: isMarketOpen ? colors.success : colors.warning, fontWeight: '600' }}>
            {isMarketOpen ? 'US stock market is open' : 'US stock market is closed'}
          </Text>
          <Text style={{ color: isMarketOpen ? colors.success : colors.warning }}>
            {isMarketOpen
              ? 'The token price is tracking the stock live.'
              : 'You can still buy, but the token can drift from the stock price until the market reopens (Mon to Fri, 9:30 to 16:00 New York time).'}
          </Text>
        </View>
      )}

      {error ? <Text style={appStyles.textDanger}>{formatError(error)}</Text> : null}
      {!pools && !error ? <ActivityIndicator color={colors.ink} /> : null}

      {bestPool ? <PoolScoreCard pool={bestPool} /> : null}
      {pools && !bestPool ? <Text style={appStyles.label}>No pool passes our liquidity checks right now.</Text> : null}

      {coin && out ? <WhatIfCard coinId={coin} symbol={out.symbol} /> : null}

      {out ? (
        <SwapPanel
          out={out}
          payOptions={category ? category.payOptions : [USDC, SOL]}
          poolAddress={bestPool?.address ?? null}
          riskNote={riskNoteFor(pools)}
          title={title}
        />
      ) : null}

      {category ? (
        <Text style={appStyles.label}>
          Today LIQENTO buys the asset for you through the best route. Depositing it in the pool to earn fees is the
          next step and is not automated yet.
        </Text>
      ) : null}

      {risks ? (
        <View style={appStyles.card}>
          <Text style={appStyles.value}>Risks you should know</Text>
          {risks.map((risk) => (
            <Text key={risk} style={appStyles.text}>
              • {risk}
            </Text>
          ))}
          <Text style={appStyles.label}>You keep control: every operation is signed in your own wallet.</Text>
        </View>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  market: {
    borderRadius: 12,
    gap: 4,
    padding: 12,
  },
})
