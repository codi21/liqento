import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { colors } from '@/constants/app-styles'
import { ellipsify } from '@/utils/ellipsify'
import { formatError } from '@/utils/format-error'

/** Connects through Mobile Wallet Adapter. Once connected, a long press disconnects. */
export function WalletButton() {
  const { account, connect, disconnect } = useMobileWallet()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>) {
    if (isLoading) {
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(formatError(e))
    } finally {
      setIsLoading(false)
    }
  }

  if (account) {
    return (
      <Pressable onLongPress={() => void run(disconnect)} style={[styles.button, styles.connected]}>
        <Text style={styles.connectedText}>{ellipsify(account.address.toString(), 4)}</Text>
      </Pressable>
    )
  }

  return (
    <Pressable onPress={() => void run(connect)} style={styles.button}>
      <Text style={styles.text}>{isLoading ? 'Connecting…' : error ? 'Retry connect' : 'Connect wallet'}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  connected: {
    backgroundColor: colors.cardRaised,
    borderColor: colors.border,
    borderWidth: 1,
  },
  connectedText: {
    color: colors.primary,
    fontWeight: '600',
  },
  text: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
})
