import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { Link } from 'expo-router'
import { ActivityIndicator, Linking, RefreshControl, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/app-header'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { AppConfig } from '@/constants/app-config'
import { appStyles, colors } from '@/constants/app-styles'
import { useActivity } from '@/features/portfolio/activity-store'
import { useWalletBalances } from '@/features/wallet/use-wallet-balances'
import { useGuardian, usePrices, useTokenizedAssets } from '@/lib/api'
import { formatAmount, formatUsd, KNOWN_TOKENS, USDC } from '@/lib/tokens'
import { ellipsify } from '@/utils/ellipsify'
import { formatError } from '@/utils/format-error'

const STATUS_COLORS = { confirmed: colors.success, failed: colors.danger, pending: colors.warning }

function exitHref(mint: string, decimals: number, symbol: string, reason?: string) {
  return { params: { decimals: String(decimals), mint, reason, symbol }, pathname: '/exit/[mint]' as const }
}

export default function PortfolioScreen() {
  const { account } = useMobileWallet()
  const balances = useWalletBalances()
  const activity = useActivity()
  const tokenized = useTokenizedAssets()

  const holdings = Object.values(balances.data ?? {})
  const prices = usePrices(holdings.map((holding) => holding.mint))
  const pools = (activity.data ?? []).flatMap((item) => (item.poolAddress ? [item.poolAddress] : []))
  const guardian = useGuardian(pools)

  const symbolOf = (mint: string) =>
    KNOWN_TOKENS[mint]?.symbol ?? tokenized.data?.find((asset) => asset.mint === mint)?.symbol ?? ellipsify(mint, 4)
  const valued = holdings
    .map((holding) => ({
      ...holding,
      usd: prices.data?.[holding.mint] ? holding.amount * prices.data[holding.mint] : null,
    }))
    .sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0))
  // Where "Exit" on a Guardian alert leads: the asset the user bought through that market, if they still hold it.
  const exitFor = (pool: string, reason: string) => {
    const mint = activity.data?.find((item) => item.poolAddress === pool)?.outMint
    const holding = mint && mint !== USDC.mint ? balances.data?.[mint] : undefined
    return holding ? exitHref(holding.mint, holding.decimals, symbolOf(holding.mint), reason) : null
  }
  const total = valued.reduce((sum, holding) => sum + (holding.usd ?? 0), 0)

  return (
    <SafeAreaView edges={['top']} style={appStyles.screen}>
      <ScrollView
        contentContainerStyle={appStyles.scroll}
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void balances.refetch()
              void prices.refetch()
              void guardian.refetch()
            }}
            refreshing={balances.isRefetching}
          />
        }
      >
        <AppHeader subtitle="Your money, in one place" />

        {!account ? <Text style={appStyles.text}>Connect your wallet to see your portfolio.</Text> : null}

        {account ? (
          <View style={appStyles.card}>
            <Text style={appStyles.eyebrow}>Total value</Text>
            <Text style={[appStyles.title, { fontSize: 40, letterSpacing: -1 }]}>
              {prices.data ? formatUsd(total) : '…'}
            </Text>
            {balances.isLoading ? <ActivityIndicator color={colors.ink} /> : null}
            {balances.error ? <Text style={appStyles.textDanger}>{formatError(balances.error)}</Text> : null}
            {valued.map((holding) => (
              <View key={holding.mint} style={[appStyles.row, { paddingVertical: 6 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={appStyles.value}>{symbolOf(holding.mint)}</Text>
                  <Text style={appStyles.label}>{formatAmount(holding.amount, 6)}</Text>
                </View>
                <Text style={appStyles.value}>{holding.usd === null ? 'No price' : formatUsd(holding.usd)}</Text>
                {holding.mint === USDC.mint ? null : (
                  <Link
                    href={exitHref(holding.mint, holding.decimals, symbolOf(holding.mint))}
                    style={{ color: colors.muted, fontWeight: '600', paddingLeft: 12 }}
                  >
                    Sell
                  </Link>
                )}
              </View>
            ))}
            <CoinGeckoAttribution />
          </View>
        ) : null}

        <View style={appStyles.card}>
          <Text style={appStyles.title}>Guardian</Text>
          {pools.length === 0 ? (
            <Text style={appStyles.label}>Guardian starts watching the markets you use after your first purchase.</Text>
          ) : guardian.error ? (
            <Text style={appStyles.textDanger}>{formatError(guardian.error)}</Text>
          ) : guardian.data?.length === 0 ? (
            <Text style={appStyles.textSuccess}>All clear. No risk alerts on the markets you use.</Text>
          ) : (
            guardian.data?.map((alert) => {
              const exit = exitFor(alert.pool, alert.message)
              return (
                <View key={`${alert.pool}-${alert.code}`} style={[appStyles.row, { gap: 12 }]}>
                  <Text style={{ color: alert.level === 'critical' ? colors.danger : colors.warning, flex: 1 }}>
                    {alert.level === 'critical' ? 'Critical' : 'Warning'}: {alert.message}
                  </Text>
                  {exit ? (
                    <Link href={exit} style={{ color: colors.danger, fontWeight: 'bold' }}>
                      Exit
                    </Link>
                  ) : null}
                </View>
              )
            })
          )}
          <CoinGeckoAttribution />
        </View>

        <View style={appStyles.card}>
          <Text style={appStyles.title}>Activity</Text>
          {activity.data?.length ? null : <Text style={appStyles.label}>Nothing yet.</Text>}
          {activity.data?.map((item) => (
            <View key={item.signature} style={[appStyles.row, { paddingVertical: 6 }]}>
              <View style={{ flex: 1 }}>
                <Text style={appStyles.value}>
                  {formatAmount(item.inAmount)} {item.inSymbol} → {formatAmount(item.outAmount, 6)} {item.outSymbol}
                </Text>
                <Text style={appStyles.label}>
                  {item.title} · {new Date(item.time).toLocaleDateString('en-US')}
                </Text>
              </View>
              <Text
                onPress={() => void Linking.openURL(AppConfig.explorerTxUrl(item.signature))}
                style={{ color: STATUS_COLORS[item.status], fontWeight: '600', textTransform: 'capitalize' }}
              >
                {item.status}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
