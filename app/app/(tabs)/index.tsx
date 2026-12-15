import { Link } from 'expo-router'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppHeader } from '@/components/app-header'
import { CoinGeckoAttribution } from '@/components/coingecko-attribution'
import { AppConfig } from '@/constants/app-config'
import { appStyles, colors } from '@/constants/app-styles'
import { dexName, scoreColor } from '@/features/invest/pool-score-card'
import { TokenizedAssetRow } from '@/features/invest/tokenized-asset-row'
import { useStrategy, useTokenizedAssets } from '@/lib/api'
import { formatError } from '@/utils/format-error'

export default function InvestHomeScreen() {
  const tokenized = useTokenizedAssets()

  return (
    <SafeAreaView edges={['top']} style={appStyles.screen}>
      <ScrollView contentContainerStyle={appStyles.scroll}>
        <AppHeader />

        <View style={styles.hero}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={appStyles.eyebrow}>{AppConfig.tagline}</Text>
            <Text style={styles.heroTitle}>
              <Text style={{ color: colors.purple }}>Dollars.</Text> <Text style={{ color: colors.cyan }}>Crypto.</Text>
              {'\n'}
              <Text style={{ color: colors.primary }}>Stocks.</Text> One tap.
            </Text>
          </View>
          <Image source={require('@/assets/images/mark.png')} style={styles.heroMark} />
        </View>

        <Text style={appStyles.eyebrow}>What do you want to hold?</Text>
        <CategoryCard accent={colors.purple} buy="Buy digital dollars with SOL" id="digital-dollar" />
        <CategoryCard accent={colors.cyan} buy="Buy SOL with digital dollars" id="crypto-income" />

        <View style={[appStyles.card, styles.accented, { borderLeftColor: colors.primary }]}>
          <Text style={appStyles.title}>Tokenized Markets</Text>
          <Text style={appStyles.label}>Stocks and funds as tokens on Solana. Buy from a few dollars.</Text>
          {tokenized.error ? <Text style={appStyles.textDanger}>{formatError(tokenized.error)}</Text> : null}
          {tokenized.data?.slice(0, 4).map((asset) => (
            <TokenizedAssetRow asset={asset} key={asset.id} />
          ))}
          <Link href="/markets" style={[appStyles.value, { color: colors.primary, paddingVertical: 4 }]}>
            See all →
          </Link>
          <CoinGeckoAttribution />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function CategoryCard({ accent, buy, id }: { accent: string; buy: string; id: string }) {
  const strategy = useStrategy(id)
  const best = strategy.data?.pools[0]

  return (
    <Link asChild href={{ params: { id }, pathname: '/invest/[id]' }}>
      <Pressable
        android_ripple={{ color: colors.cardRaised }}
        style={StyleSheet.flatten([appStyles.card, styles.accented, { borderLeftColor: accent }])}
      >
        <View style={appStyles.row}>
          <Text style={appStyles.title}>{strategy.data?.title ?? '…'}</Text>
          {best ? (
            <View style={[styles.score, { backgroundColor: scoreColor(best.score) }]}>
              <Text style={styles.scoreText}>{best.score}/100</Text>
            </View>
          ) : null}
        </View>
        <Text style={[appStyles.text, { color: accent, fontWeight: '600' }]}>{buy} →</Text>
        {strategy.error ? <Text style={appStyles.textDanger}>{formatError(strategy.error)}</Text> : null}
        {best ? (
          <Text style={appStyles.label}>
            Top pick today: {best.name} on {dexName(best.dex)}
          </Text>
        ) : null}
        <CoinGeckoAttribution />
      </Pressable>
    </Link>
  )
}

const styles = StyleSheet.create({
  accented: {
    borderLeftWidth: 4,
  },
  hero: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 4,
  },
  heroMark: {
    height: 116,
    width: 116,
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: 'bold',
    letterSpacing: -0.8,
    lineHeight: 36,
  },
  score: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreText: {
    color: colors.onPrimary,
    fontSize: 13,
    fontWeight: 'bold',
  },
})
