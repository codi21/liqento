import { View } from 'react-native'

export function TabGlyph({ name, color }: { name: string; color: string }) {
  if (name === 'markets') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3 }}>
        {[9, 18, 13].map((height) => (
          <View key={height} style={{ height, width: 4, borderRadius: 2, backgroundColor: color }} />
        ))}
      </View>
    )
  }
  if (name === 'portfolio') {
    return (
      <View
        style={{ width: 22, height: 17, borderRadius: 5, borderWidth: 2, borderColor: color, justifyContent: 'center' }}
      >
        <View style={{ height: 5, width: 7, backgroundColor: color, alignSelf: 'flex-end', borderRadius: 2 }} />
      </View>
    )
  }
  return (
    <View
      style={{
        width: 19,
        height: 19,
        borderWidth: 2,
        borderColor: color,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
    </View>
  )
}
