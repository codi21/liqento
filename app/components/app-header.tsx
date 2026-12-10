import { Text, View } from 'react-native'
import { AppConfig } from '@/constants/app-config'
import { appStyles } from '@/constants/app-styles'
import { WalletButton } from '@/features/wallet/wallet-button'

export function AppHeader({ subtitle }: { subtitle?: string }) {
  return (
    <View style={appStyles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[appStyles.title, { fontSize: 24, letterSpacing: 1 }]}>{AppConfig.name}</Text>
        {subtitle ? <Text style={appStyles.label}>{subtitle}</Text> : null}
      </View>
      <WalletButton />
    </View>
  )
}
