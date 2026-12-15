import { Stack, useLocalSearchParams } from 'expo-router'
import { ScrollView, Text } from 'react-native'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { appStyles } from '@/constants/app-styles'
import { SwapPanel } from '@/features/invest/swap-panel'
import { USDC } from '@/lib/tokens'

/** Guardian's way out: turn a holding back into digital dollars with one signature. */
export default function ExitScreen() {
  const params = useLocalSearchParams<{ decimals: string; mint: string; reason?: string; symbol: string }>()
  const token = { decimals: Number(params.decimals), mint: params.mint, symbol: params.symbol }

  return (
    <ScrollView contentContainerStyle={appStyles.scroll} keyboardShouldPersistTaps="handled" style={appStyles.screen}>
      <Stack.Screen options={{ title: `Exit ${params.symbol}` }} />
      {params.reason ? <Text style={appStyles.textDanger}>{params.reason}</Text> : null}
      <Text style={appStyles.text}>
        Sell your {params.symbol} for digital dollars (USDC). Tap Max to exit everything, then sign once in your wallet.
      </Text>
      <SwapPanel action="Exit to" out={USDC} payOptions={[token]} poolAddress={null} title={`Exit ${params.symbol}`} />
      <Text style={appStyles.label}>You keep control: nothing moves until you sign in your own wallet.</Text>
      <CoinGeckoAttribution />
    </ScrollView>
  )
}
