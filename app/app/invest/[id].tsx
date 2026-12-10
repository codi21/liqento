import { PublicKey } from '@solana/web3.js'
import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { Stack, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { AppModeToggle } from '@/components/app-mode'
import { appStyles, colors } from '@/constants/app-styles'
import { PoolScoreCard } from '@/features/invest/pool-score-card'
import { SwapPanel } from '@/features/invest/swap-panel'
import { useStrategy, useTokenPools } from '@/lib/api'
import { SOL, Token, USDC } from '@/lib/tokens'
import { formatError } from '@/utils/format-error'

// What the user ends up holding for each category, and what they can pay with.
const CATEGORY_TARGETS: Record<string, { out: Token; payOptions: Token[] }> = {
  'crypto-income': { out: SOL, payOptions: [USDC] },
  'digital-dollar': { out: USDC, payOptions: [SOL] },
}

const TOKENIZED_RISKS = [
  'Price follows the underlying stock',
  'Issuer risk',
  'Lower liquidity when the stock market is closed',
  'Smart contract',
]

export default function InvestScreen() {
  const params = useLocalSearchParams<{ id: string; issuer?: string; name?: string; symbol?: string }>()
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

  return (
    <ScrollView contentContainerStyle={appStyles.scroll} keyboardShouldPersistTaps="handled" style={appStyles.screen}>
      <Stack.Screen options={{ title }} />
      <AppModeToggle />
      {summary ? <Text style={appStyles.text}>{summary}</Text> : null}

      {error ? <Text style={appStyles.textDanger}>{formatError(error)}</Text> : null}
      {!pools && !error ? <ActivityIndicator color={colors.ink} /> : null}

      {bestPool ? <PoolScoreCard pool={bestPool} /> : null}
      {pools && !bestPool ? <Text style={appStyles.label}>No pool passes our liquidity checks right now.</Text> : null}

      {out ? (
        <SwapPanel
          out={out}
          payOptions={category ? category.payOptions : [USDC, SOL]}
          poolAddress={bestPool?.address ?? null}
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
