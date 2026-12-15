import { StyleSheet, Text, View } from 'react-native'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { appStyles, colors } from '@/constants/app-styles'
import { usePriceHistory } from '@/lib/api'
import { formatPct, formatUsd } from '@/lib/tokens'

const STAKE = 100
const BARS = 30

/** "If you had put $100 in 30 days ago": the real price history, in money the user understands. */
export function WhatIfCard({ coinId, symbol }: { coinId: string; symbol: string }) {
  const history = usePriceHistory(coinId)
  const prices = history.data
  if (!prices || prices.length < 2) {
    return null
  }

  const first = prices[0]
  const today = (STAKE * prices[prices.length - 1]) / first
  const isUp = today >= STAKE
  // One bar per day, each showing what the $100 was worth that day.
  const values = Array.from({ length: BARS }, (_, i) => {
    const index = Math.round((i * (prices.length - 1)) / (BARS - 1))
    return (STAKE * prices[index]) / first
  })
  const low = Math.min(...values)
  const high = Math.max(...values)
  const worst = Math.min(...prices.map((price) => (STAKE * price) / first))

  return (
    <View style={appStyles.card}>
      <Text style={appStyles.eyebrow}>
        If you had put ${STAKE} in {symbol} 30 days ago
      </Text>
      <View style={[appStyles.row, { alignItems: 'baseline' }]}>
        <Text style={[appStyles.title, { fontSize: 32 }]}>{formatUsd(today)}</Text>
        <Text style={{ color: isUp ? colors.success : colors.danger, fontSize: 15, fontWeight: '600' }}>
          {formatPct(today - STAKE)}
        </Text>
      </View>
      <View style={styles.chart}>
        {values.map((value, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              {
                backgroundColor: value >= STAKE ? colors.success : colors.danger,
                height: `${15 + (85 * (value - low)) / (high - low || 1)}%`,
              },
            ]}
          />
        ))}
      </View>
      <Text style={appStyles.label}>
        At its lowest point your ${STAKE} was worth {formatUsd(worst)}. Past results do not predict future ones.
      </Text>
      <CoinGeckoAttribution />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    borderRadius: 2,
    flex: 1,
  },
  chart: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 2,
    height: 64,
  },
})
