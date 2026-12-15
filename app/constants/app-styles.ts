import { StyleSheet } from 'react-native'

export const colors = {
  background: '#000000',
  border: '#1E2230',
  card: '#0E1016',
  cardRaised: '#171A23',
  cyan: '#22D3EE',
  danger: '#FF5C6C',
  dangerSoft: '#2A1216',
  ink: '#F5F7FA',
  muted: '#8B93A7',
  onPrimary: '#0A0C10',
  primary: '#C6F432',
  purple: '#A855F7',
  success: '#3DDC97',
  successSoft: '#0F2A20',
  warning: '#FFC555',
  warningSoft: '#2B220F',
}

export const appStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
    padding: 18,
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scroll: {
    gap: 16,
    padding: 16,
    paddingBottom: 32,
  },
  stack: {
    gap: 8,
  },
  text: {
    color: colors.ink,
    fontSize: 15,
  },
  textDanger: {
    color: colors.danger,
  },
  textSuccess: {
    color: colors.success,
  },
  title: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: -0.3,
  },
  value: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
})
