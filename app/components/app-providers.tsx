import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PropsWithChildren } from 'react'
import { MobileWalletProvider } from '@wallet-ui/react-native-web3js'
import { AppModeProvider } from '@/components/app-mode'
import { AppConfig } from '@/constants/app-config'

const identity = { name: AppConfig.name }
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } })

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <MobileWalletProvider chain={AppConfig.network.id} endpoint={AppConfig.network.url} identity={identity}>
        <AppModeProvider>{children}</AppModeProvider>
      </MobileWalletProvider>
    </QueryClientProvider>
  )
}
