import { Linking, Text } from 'react-native'
import { appStyles } from '@/constants/app-styles'

export function CoinGeckoAttribution() {
  return (
    <Text onPress={() => void Linking.openURL('https://www.coingecko.com')} style={appStyles.label}>
      Data by <Text style={{ fontWeight: '700' }}>CoinGecko</Text>
    </Text>
  )
}
