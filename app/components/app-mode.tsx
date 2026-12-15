import { createContext, PropsWithChildren, useContext, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '@/constants/app-styles'

// Simple Mode hides the DeFi vocabulary. Advanced Mode shows the same data in full.
const AppModeContext = createContext({ isAdvanced: false, setIsAdvanced: (_value: boolean) => {} })

export function AppModeProvider({ children }: PropsWithChildren) {
  const [isAdvanced, setIsAdvanced] = useState(false)
  return <AppModeContext.Provider value={{ isAdvanced, setIsAdvanced }}>{children}</AppModeContext.Provider>
}

export function useAppMode() {
  return useContext(AppModeContext)
}

export function AppModeToggle() {
  const { isAdvanced, setIsAdvanced } = useAppMode()
  return (
    <View style={styles.toggle}>
      {[false, true].map((advanced) => (
        <Pressable
          key={String(advanced)}
          onPress={() => setIsAdvanced(advanced)}
          style={[styles.option, isAdvanced === advanced && styles.selected]}
        >
          <Text style={[styles.text, isAdvanced === advanced && styles.selectedText]}>
            {advanced ? 'Advanced' : 'Simple'}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  option: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  selectedText: {
    color: colors.onPrimary,
  },
  text: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  toggle: {
    alignSelf: 'flex-start',
    backgroundColor: colors.cardRaised,
    borderRadius: 999,
    flexDirection: 'row',
    padding: 3,
  },
})
