import { TabGlyph } from '@/components/tab-glyph'
import { Tabs } from 'expo-router'
import { colors } from '@/constants/app-styles'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ focused }) => <TabGlyph name={route.name} color={focused ? colors.primary : colors.muted} />,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Invest' }} />
      <Tabs.Screen name="markets" options={{ title: 'Markets' }} />
      <Tabs.Screen name="portfolio" options={{ title: 'Portfolio' }} />
    </Tabs>
  )
}
