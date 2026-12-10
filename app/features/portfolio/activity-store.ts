import AsyncStorage from '@react-native-async-storage/async-storage'
import { useQuery, useQueryClient } from '@tanstack/react-query'

// Every operation the user signed in LIQENTO, kept on the device.
// 'pending' means it was sent but we could not confirm it: it is shown, never hidden.
export type Activity = {
  inAmount: number
  inSymbol: string
  outAmount: number
  outMint: string
  outSymbol: string
  poolAddress: string | null
  signature: string
  status: 'confirmed' | 'failed' | 'pending'
  time: number
  title: string
}

const STORAGE_KEY = 'liqento:activity'
const QUERY_KEY = ['activity']

async function readActivity(): Promise<Activity[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  return raw ? (JSON.parse(raw) as Activity[]) : []
}

export function useActivity() {
  return useQuery({ queryFn: readActivity, queryKey: QUERY_KEY })
}

export function useSaveActivity() {
  const queryClient = useQueryClient()
  // Adds the entry, or updates it when the signature is already stored.
  return async (entry: Activity) => {
    const others = (await readActivity()).filter((item) => item.signature !== entry.signature)
    const next = [entry, ...others].slice(0, 50)
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    queryClient.setQueryData(QUERY_KEY, next)
  }
}
