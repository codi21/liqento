import { Tabs } from 'expo-router'
import { colors } from '@/constants/app-styles'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 15, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Invest' }} />
      <Tabs.Screen name="markets" options={{ title: 'Markets' }} />
      <Tabs.Screen name="portfolio" options={{ title: 'Portfolio' }} />
    </Tabs>
  )
}
