import { Image, Text, View } from 'react-native'
import { AppConfig } from '@/constants/app-config'
import { appStyles } from '@/constants/app-styles'
import { WalletButton } from '@/features/wallet/wallet-button'

export function AppHeader({ subtitle }: { subtitle?: string }) {
  return (
    <View style={appStyles.row}>
      <View style={{ flex: 1 }}>
        <Image
          accessibilityLabel={AppConfig.name}
          resizeMode="contain"
          source={require('@/assets/images/logo.png')}
          style={{ height: 30, width: 112 }}
        />
        {subtitle ? <Text style={appStyles.label}>{subtitle}</Text> : null}
      </View>
      <WalletButton />
    </View>
  )
}
