import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import 'react-native-reanimated'
import { AppProviders } from '@/components/app-providers'
import { colors } from '@/constants/app-styles'

export default function RootLayout() {
  return (
    <AppProviders>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.ink,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="invest/[id]" options={{ headerBackTitle: 'Back', title: '' }} />
        <Stack.Screen name="exit/[mint]" options={{ headerBackTitle: 'Back', title: '' }} />
      </Stack>
      <StatusBar style="light" />
    </AppProviders>
  )
}
