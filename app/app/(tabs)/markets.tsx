import { Image } from 'expo-image'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/app-header'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { appStyles, colors } from '@/constants/app-styles'
import { TokenizedAssetRow } from '@/features/invest/tokenized-asset-row'
import { useMarkets, useTokenizedAssets } from '@/lib/api'
import { formatPct, formatUsd } from '@/lib/tokens'
import { formatError } from '@/utils/format-error'

export default function MarketsScreen() {
  const tokenized = useTokenizedAssets()
  const markets = useMarkets()

  return (
    <SafeAreaView edges={['top']} style={appStyles.screen}>
      <ScrollView contentContainerStyle={appStyles.scroll}>
        <AppHeader subtitle="Prices, live" />

        <View style={appStyles.card}>
          <Text style={appStyles.title}>Tokenized stocks</Text>
          <Text style={appStyles.label}>Only assets with a verified Solana address. Tap one to buy.</Text>
          {tokenized.isLoading ? <ActivityIndicator color={colors.ink} /> : null}
          {tokenized.error ? <Text style={appStyles.textDanger}>{formatError(tokenized.error)}</Text> : null}
          {tokenized.data?.map((asset) => (
            <TokenizedAssetRow asset={asset} key={asset.id} />
          ))}
          <CoinGeckoAttribution />
        </View>

        <View style={appStyles.card}>
          <Text style={appStyles.title}>Crypto</Text>
          {markets.isLoading ? <ActivityIndicator color={colors.ink} /> : null}
          {markets.error ? <Text style={appStyles.textDanger}>{formatError(markets.error)}</Text> : null}
          {markets.data?.slice(0, 20).map((coin) => (
            <View key={coin.id} style={[appStyles.row, { gap: 12, paddingVertical: 8 }]}>
              <Image source={coin.image} style={{ borderRadius: 18, height: 36, width: 36 }} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={appStyles.value}>
                  {coin.name}
                </Text>
                <Text style={appStyles.label}>{coin.symbol.toUpperCase()}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={appStyles.value}>{formatUsd(coin.current_price)}</Text>
                <Text
                  style={{
                    color: (coin.price_change_percentage_24h ?? 0) < 0 ? colors.danger : colors.success,
                    fontSize: 13,
                  }}
                >
                  {formatPct(coin.price_change_percentage_24h)}
                </Text>
              </View>
            </View>
          ))}
          <CoinGeckoAttribution />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
