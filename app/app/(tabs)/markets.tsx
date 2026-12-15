import { Image } from 'expo-image'
import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/app-header'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { Heading, ui } from '@/components/discovery'
import { appStyles as a, colors as c } from '@/constants/app-styles'
import { TokenizedAssetRow } from '@/features/invest/tokenized-asset-row'
import { useMarkets, useTokenizedAssets } from '@/lib/api'
import { formatPct, formatUsd } from '@/lib/tokens'
import { formatError } from '@/utils/format-error'

const filters = ['Stocks', 'Crypto'] as const

export default function MarketsScreen() {
  const stocks = useTokenizedAssets()
  const crypto = useMarkets()
  const [filter, setFilter] = useState<(typeof filters)[number]>('Stocks')
  const [search, setSearch] = useState('')
  const isStock = filter === 'Stocks'
  const query = isStock ? stocks : crypto
  const matches = (item: { name: string; symbol: string }) =>
    (item.name + ' ' + item.symbol).toLowerCase().includes(search.trim().toLowerCase())
  const assets = stocks.data?.filter(matches) ?? []
  const coins = crypto.data?.filter(matches) ?? []
  const empty = (isStock ? assets : coins).length === 0

  return (
    <SafeAreaView edges={['top']} style={a.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={a.scroll}>
        <AppHeader />
        <Heading title="Markets" />
        <View style={[a.row, { backgroundColor: c.cardRaised, borderRadius: 16, paddingHorizontal: 16 }]}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or symbol"
            placeholderTextColor={c.muted}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search markets"
            style={[a.text, { flex: 1, minHeight: 50 }]}
          />
          {search.length > 0 && (
            <Pressable hitSlop={8} onPress={() => setSearch('')} accessibilityRole="button">
              <Text style={ui.link}>Clear</Text>
            </Pressable>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {filters.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === item }}
              onPress={() => {
                setFilter(item)
                setSearch('')
              }}
              style={{
                flex: 1,
                minHeight: 46,
                justifyContent: 'center',
                borderRadius: 24,
                backgroundColor: item === filter ? c.primary : c.cardRaised,
              }}
            >
              <Text style={[a.value, { textAlign: 'center', color: item === filter ? c.onPrimary : c.ink }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={ui.note}>
          {isStock ? 'Tokenized stocks on Solana. Tap an asset for details.' : 'Crypto prices for reference only.'}
        </Text>
        <View style={a.row}>
          <Text style={a.eyebrow}>Asset</Text>
          <Text style={a.eyebrow}>USD / 24h</Text>
        </View>
        <View>
          {query.isLoading ? <ActivityIndicator color={c.primary} /> : null}
          {query.error ? <Text style={a.textDanger}>{formatError(query.error)}</Text> : null}
          {!query.isLoading && !query.error && empty && (
            <Text style={ui.note}>
              {search.trim() ? 'No matches. Try a different symbol.' : 'No assets available.'}
            </Text>
          )}
          {isStock
            ? assets.map((asset) => <TokenizedAssetRow key={asset.id} asset={asset} />)
            : coins.map((coin) => (
                <View key={coin.id} style={[a.row, ui.rule, { gap: 12 }]}>
                  <Image source={coin.image} style={{ borderRadius: 20, height: 40, width: 40 }} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text numberOfLines={1} style={a.value}>
                      {coin.name}
                    </Text>
                    <Text style={a.label}>{coin.symbol.toUpperCase()}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={ui.number}>{formatUsd(coin.current_price)}</Text>
                    <Text
                      style={{
                        color:
                          coin.price_change_percentage_24h == null
                            ? c.muted
                            : coin.price_change_percentage_24h < 0
                              ? c.danger
                              : c.success,
                      }}
                    >
                      {formatPct(coin.price_change_percentage_24h)}
                    </Text>
                  </View>
                </View>
              ))}
        </View>
        <CoinGeckoAttribution />
      </ScrollView>
    </SafeAreaView>
  )
}
