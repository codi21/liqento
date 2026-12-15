import { Image } from 'expo-image'
import { ui } from '@/components/discovery'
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
      <Pressable style={StyleSheet.flatten([appStyles.row, ui.rule, { gap: 12 }])}>
        <Image source={asset.image} style={{ borderRadius: 20, height: 40, width: 40 }} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text numberOfLines={1} style={appStyles.value}>
            {asset.name}
          </Text>
          <Text style={appStyles.label}>
            {asset.symbol} · {asset.issuer}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={ui.number}>{formatUsd(asset.priceUsd)}</Text>
          <Text
            style={{
              color:
                asset.change24hPct == null ? colors.muted : asset.change24hPct < 0 ? colors.danger : colors.success,
              fontSize: 13,
            }}
          >
            {formatPct(asset.change24hPct)}
          </Text>
        </View>
      </Pressable>
    </Link>
  )
}
