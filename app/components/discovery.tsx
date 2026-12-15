import { StyleSheet, Text, View } from 'react-native'
import { colors as c } from '@/constants/app-styles'

export function Heading({ title, note }: { title: string; note?: string }) {
  return (
    <View style={{ gap: 5, marginTop: 6 }}>
      <Text accessibilityRole="header" style={ui.h1}>
        {title}
        <Text style={{ color: c.primary }}>.</Text>
      </Text>
      {note ? <Text style={ui.note}>{note}</Text> : null}
    </View>
  )
}

// Decorative linework stays behind the content and never intercepts a touch.
export function Orbit({ color }: { color: string }) {
  return (
    <View pointerEvents="none" accessible={false} style={ui.art}>
      {Array.from({ length: 10 }, (_, i) => (
        <View
          key={i}
          style={[
            ui.ring,
            {
              borderColor: color,
              opacity: 0.12 + i * 0.045,
              transform: [{ rotate: `${-62 + i * 6}deg` }],
            },
          ]}
        />
      ))}
    </View>
  )
}

export const ui = StyleSheet.create({
  h1: { color: c.ink, fontSize: 34, fontWeight: '700', letterSpacing: -1.3 },
  note: { color: '#ABB2C3', fontSize: 14, lineHeight: 20 },
  panel: { backgroundColor: c.card, borderRadius: 24, padding: 18, gap: 12, overflow: 'hidden' },
  section: { fontWeight: '700', fontSize: 21, letterSpacing: -0.6, color: c.ink, flexShrink: 1 },
  art: { position: 'absolute', width: 160, height: 160, right: -44, top: -25 },
  ring: { position: 'absolute', left: 45, top: 4, width: 72, height: 155, borderRadius: 44, borderWidth: 1 },
  rule: { borderTopColor: c.border, borderTopWidth: 1, paddingVertical: 13 },
  link: { color: c.primary, fontWeight: '700', fontSize: 15, paddingVertical: 13 },
  number: { color: c.ink, fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
})
