import { StyleSheet } from 'react-native'

export const colors = {
  background: '#F5F6F8',
  border: '#E3E6EB',
  card: '#FFFFFF',
  danger: '#B3261E',
  dangerSoft: '#FCEBEA',
  ink: '#0E1525',
  muted: '#667085',
  primary: '#0E1525',
  success: '#12805C',
  successSoft: '#E4F5EE',
  warning: '#9A6700',
  warningSoft: '#FFF4D6',
}

export const appStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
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
  },
  value: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
})
