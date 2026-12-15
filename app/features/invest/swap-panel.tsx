import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useAppMode } from '@/components/app-mode'
import { AppConfig } from '@/constants/app-config'
import { appStyles, colors } from '@/constants/app-styles'
import { useSaveActivity } from '@/features/portfolio/activity-store'
import { useWalletBalances } from '@/features/wallet/use-wallet-balances'
import { WalletButton } from '@/features/wallet/wallet-button'
import { usePrices } from '@/lib/api'
import { buildSwapTransaction, getQuote, routeLabel } from '@/lib/jupiter'
import { formatAmount, formatUsd, fromBaseUnits, SOL, SOL_FEE_RESERVE, toBaseUnits, Token } from '@/lib/tokens'
import { formatError } from '@/utils/format-error'

type Step =
  | { kind: 'idle' }
  | { kind: 'working'; message: string }
  | { kind: 'error'; message: string }
  // 'pending': the wallet sent it but we could not confirm it. We say so and link to the explorer.
  | { kind: 'done'; signature: string; status: 'confirmed' | 'failed' | 'pending' }

const QUICK_AMOUNTS: Record<string, string[]> = { SOL: ['0.01', '0.05', '0.1'], USDC: ['5', '10', '25'] }

export function SwapPanel({
  action = 'Buy',
  out,
  payOptions,
  poolAddress,
  riskNote,
  title,
}: {
  action?: string
  out: Token
  payOptions: Token[]
  poolAddress: string | null
  /** A reason to think twice. When set, the user has to acknowledge it before signing. */
  riskNote?: string | null
  title: string
}) {
  const { account, connection, signAndSendTransactions } = useMobileWallet()
  const { isAdvanced } = useAppMode()
  const queryClient = useQueryClient()
  const saveActivity = useSaveActivity()
  const balances = useWalletBalances()
  const [pay, setPay] = useState(payOptions[0])
  const [amount, setAmount] = useState('')
  const [step, setStep] = useState<Step>({ kind: 'idle' })
  const [isRiskAccepted, setIsRiskAccepted] = useState(false)

  const units = toBaseUnits(amount, pay.decimals)
  const prices = usePrices([pay.mint, out.mint])
  const quote = useQuery({
    enabled: units !== null,
    queryFn: () => getQuote({ amount: units as string, inputMint: pay.mint, outputMint: out.mint }),
    queryKey: ['quote', pay.mint, out.mint, units],
    refetchInterval: 20_000,
    retry: false,
  })

  const payAmount = units ? fromBaseUnits(units, pay.decimals) : 0
  const balance = balances.data?.[pay.mint]?.amount
  const spendable =
    balance === undefined ? undefined : Math.max(0, balance - (pay.mint === SOL.mint ? SOL_FEE_RESERVE : 0))
  const isOverBalance = spendable !== undefined && payAmount > spendable
  const isWorking = step.kind === 'working'
  const canInvest = !!account && !!quote.data && !isOverBalance && !isWorking
  const needsRiskCheck = !!riskNote && !isRiskAccepted

  async function invest() {
    if (!account || !units) {
      return
    }
    try {
      setStep({ kind: 'working', message: 'Preparing your transaction…' })
      // Always sign against a fresh quote, never the one that has been sitting on screen.
      const fresh = await getQuote({ amount: units, inputMint: pay.mint, outputMint: out.mint })
      const { lastValidBlockHeight, transaction } = await buildSwapTransaction({
        quote: fresh,
        userPublicKey: account.address.toString(),
      })
      const { context } = await connection.getLatestBlockhashAndContext()

      setStep({ kind: 'working', message: 'Approve it in your wallet…' })
      const signature = await signAndSendTransactions(transaction, context.slot)

      const entry = {
        inAmount: payAmount,
        inSymbol: pay.symbol,
        outAmount: fromBaseUnits(fresh.outAmount, out.decimals),
        outMint: out.mint,
        outSymbol: out.symbol,
        poolAddress,
        signature,
        time: Date.now(),
        title,
      }
      await saveActivity({ ...entry, status: 'pending' })

      setStep({ kind: 'working', message: 'Confirming on Solana…' })
      let status: 'confirmed' | 'failed' | 'pending' = 'pending'
      try {
        const result = await connection.confirmTransaction(
          { blockhash: transaction.message.recentBlockhash, lastValidBlockHeight, signature },
          'confirmed',
        )
        status = result.value.err ? 'failed' : 'confirmed'
      } catch {
        // Could not confirm in time. It may still land, so it stays visible as pending.
      }
      await saveActivity({ ...entry, status })
      void Haptics.notificationAsync(
        status === 'failed' ? Haptics.NotificationFeedbackType.Error : Haptics.NotificationFeedbackType.Success,
      ).catch(() => {})
      setStep({ kind: 'done', signature, status })
      setAmount('')
      void queryClient.invalidateQueries({ queryKey: ['wallet-balances'] })
    } catch (error) {
      setStep({ kind: 'error', message: formatError(error) })
    }
  }

  return (
    <View style={appStyles.card}>
      <View style={appStyles.row}>
        <Text style={appStyles.eyebrow}>You pay</Text>
        {account ? (
          <Text style={appStyles.label}>
            Balance: {balance === undefined ? '…' : `${formatAmount(balance)} ${pay.symbol}`}
          </Text>
        ) : null}
      </View>

      <View style={styles.amountRow}>
        <TextInput
          keyboardType="decimal-pad"
          onChangeText={(value) => {
            setAmount(value)
            setStep({ kind: 'idle' })
          }}
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={styles.amountInput}
          value={amount}
        />
        <View style={styles.payOptions}>
          {payOptions.map((option) => (
            <Pressable
              key={option.mint}
              onPress={() => {
                setPay(option)
                setAmount('')
              }}
              style={[styles.chip, option.mint === pay.mint && styles.chipSelected]}
            >
              <Text style={[styles.chipText, option.mint === pay.mint && styles.chipTextSelected]}>
                {option.symbol}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.quickRow}>
        {(QUICK_AMOUNTS[pay.symbol] ?? []).map((value) => (
          <Pressable key={value} onPress={() => setAmount(value)} style={styles.chip}>
            <Text style={styles.chipText}>
              {value} {pay.symbol}
            </Text>
          </Pressable>
        ))}
        {spendable ? (
          <Pressable onPress={() => setAmount(toPlainAmount(spendable, pay.decimals))} style={styles.chip}>
            <Text style={styles.chipText}>Max</Text>
          </Pressable>
        ) : null}
      </View>

      {units ? (
        <View style={[appStyles.stack, styles.summary]}>
          <SummaryRow
            label="Worth about"
            value={formatUsd(prices.data?.[pay.mint] ? payAmount * prices.data[pay.mint] : null)}
          />
          <SummaryRow
            label="You receive about"
            value={
              quote.data
                ? `${formatAmount(fromBaseUnits(quote.data.outAmount, out.decimals), 6)} ${out.symbol}`
                : quote.isError
                  ? 'No route found'
                  : '…'
            }
          />
          {quote.data && isAdvanced ? (
            <>
              <SummaryRow
                label="Minimum received"
                value={`${formatAmount(fromBaseUnits(quote.data.otherAmountThreshold, out.decimals), 6)} ${out.symbol}`}
              />
              <SummaryRow label="Price impact" value={`${(Number(quote.data.priceImpactPct) * 100).toFixed(3)}%`} />
              <SummaryRow label="Max slippage" value={`${quote.data.slippageBps / 100}%`} />
              <SummaryRow label="Route (Jupiter)" value={routeLabel(quote.data)} />
            </>
          ) : null}
          <SummaryRow label="Network fee" value="Less than $0.01" />
        </View>
      ) : null}

      {isOverBalance ? (
        <Text style={appStyles.textDanger}>
          Not enough {pay.symbol}.
          {pay.mint === SOL.mint ? ` We keep ${SOL_FEE_RESERVE} SOL aside for network fees.` : ''}
        </Text>
      ) : null}
      {quote.isError && units ? <Text style={appStyles.textDanger}>{formatError(quote.error)}</Text> : null}

      {riskNote ? (
        <View style={[styles.outcome, { backgroundColor: colors.warningSoft }]}>
          <Text style={{ color: colors.warning, fontWeight: '600' }}>Check before you sign</Text>
          <Text style={{ color: colors.warning }}>{riskNote}</Text>
        </View>
      ) : null}

      {account ? (
        <Pressable
          disabled={!canInvest}
          onPress={() => (needsRiskCheck ? setIsRiskAccepted(true) : void invest())}
          style={[styles.investButton, !canInvest && styles.investButtonDisabled]}
        >
          <Text style={styles.investText}>
            {isWorking ? step.message : needsRiskCheck ? 'I understand the risk' : `${action} ${out.symbol}`}
          </Text>
        </Pressable>
      ) : (
        <View style={{ alignItems: 'center' }}>
          <WalletButton />
        </View>
      )}

      {step.kind === 'error' ? <Text style={appStyles.textDanger}>Nothing was sent. {step.message}</Text> : null}
      {step.kind === 'done' ? <Outcome signature={step.signature} status={step.status} /> : null}
    </View>
  )
}

/** A number as plain digits ("0.000001", never "1e-6"), cut to the token's decimals. */
function toPlainAmount(value: number, decimals: number) {
  const factor = 10 ** Math.min(decimals, 6)
  const text = (Math.floor(value * factor) / factor).toFixed(Math.min(decimals, 6))
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text
}

const OUTCOMES = {
  confirmed: { color: colors.success, soft: colors.successSoft, text: 'Done. Your operation is confirmed on Solana.' },
  failed: {
    color: colors.danger,
    soft: colors.dangerSoft,
    text: 'The transaction failed onchain. Your funds did not move.',
  },
  pending: {
    color: colors.warning,
    soft: colors.warningSoft,
    text: 'Sent, but not confirmed yet. Check the transaction before trying again.',
  },
}

function Outcome({ signature, status }: { signature: string; status: keyof typeof OUTCOMES }) {
  const outcome = OUTCOMES[status]
  return (
    <View style={[styles.outcome, { backgroundColor: outcome.soft }]}>
      <Text style={{ color: outcome.color, fontWeight: '600' }}>{outcome.text}</Text>
      <Text
        onPress={() => void Linking.openURL(AppConfig.explorerTxUrl(signature))}
        style={{ color: outcome.color, textDecorationLine: 'underline' }}
      >
        View transaction
      </Text>
    </View>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={appStyles.row}>
      <Text style={appStyles.label}>{label}</Text>
      <Text style={[appStyles.value, { flexShrink: 1, textAlign: 'right' }]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  amountInput: {
    color: colors.ink,
    flex: 1,
    fontSize: 40,
    fontWeight: 'bold',
    letterSpacing: -1,
    padding: 0,
  },
  amountRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.cardRaised,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.onPrimary,
  },
  investButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    marginTop: 4,
    paddingVertical: 17,
  },
  investButtonDisabled: {
    opacity: 0.4,
  },
  investText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  outcome: {
    borderRadius: 12,
    gap: 4,
    padding: 12,
  },
  payOptions: {
    flexDirection: 'row',
    gap: 6,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  summary: {
    borderColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 12,
  },
})
