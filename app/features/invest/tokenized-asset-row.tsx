import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { appStyles, colors } from '@/constants/app-styles'
import { TokenizedAsset } from '@/lib/api'
import { formatPct, formatUsd } from '@/lib/tokens'

export function TokenizedAssetRow({ asset }: { asset: TokenizedAsset }) {
  return (
    <Link
      asChild
      href={{
        params: { coin: asset.id, id: asset.mint, issuer: asset.issuer, name: asset.name, symbol: asset.symbol },
        pathname: '/invest/[id]',
      }}
    >
      <Pressable style={StyleSheet.flatten([appStyles.row, { gap: 12, paddingVertical: 8 }])}>
        <Image source={asset.image} style={{ borderRadius: 18, height: 36, width: 36 }} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={appStyles.value}>
            {asset.name}
          </Text>
          <Text style={appStyles.label}>
            {asset.symbol} · {asset.issuer}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={appStyles.value}>{formatUsd(asset.priceUsd)}</Text>
          <Text style={{ color: (asset.change24hPct ?? 0) < 0 ? colors.danger : colors.success, fontSize: 13 }}>
            {formatPct(asset.change24hPct)}
          </Text>
        </View>
      </Pressable>
    </Link>
  )
}
