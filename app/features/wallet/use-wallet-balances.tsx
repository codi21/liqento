import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js'
import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { SOL } from '@/lib/tokens'

export type Holding = {
  amount: number
  decimals: number
  mint: string
}

const TOKEN_PROGRAMS = [
  new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),
  // Token-2022: tokenized stocks (xStocks) live here.
  new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'),
]

/** SOL plus every token the wallet holds, keyed by mint. */
export function useWalletBalances() {
  const { account, chain, connection } = useMobileWallet()
  const address = account?.address

  return useQuery({
    enabled: !!address,
    queryFn: async () => {
      const owner = address as PublicKey
      const [lamports, ...tokenAccounts] = await Promise.all([
        connection.getBalance(owner),
        ...TOKEN_PROGRAMS.map((programId) => connection.getParsedTokenAccountsByOwner(owner, { programId })),
      ])
      const holdings: Record<string, Holding> = {
        [SOL.mint]: { amount: lamports / LAMPORTS_PER_SOL, decimals: SOL.decimals, mint: SOL.mint },
      }
      for (const { account: tokenAccount } of tokenAccounts.flatMap((result) => result.value)) {
        const info = tokenAccount.data.parsed.info
        const amount = info.tokenAmount.uiAmount ?? 0
        if (amount > 0) {
          const previous = holdings[info.mint]?.amount ?? 0
          holdings[info.mint] = { amount: previous + amount, decimals: info.tokenAmount.decimals, mint: info.mint }
        }
      }
      return holdings
    },
    queryKey: ['wallet-balances', chain, address?.toString()],
  })
}
