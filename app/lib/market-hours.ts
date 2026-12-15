// Tokenized stocks trade 24/7 on Solana, but their price follows the US stock market,
// which is open Monday to Friday, 9:30 to 16:00 New York time. Holidays are not covered.

/** Day of the month (UTC) of the nth Sunday of a month. */
function nthSunday(year: number, month: number, n: number) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay()
  return 1 + ((7 - firstWeekday) % 7) + (n - 1) * 7
}

/** US daylight saving time: second Sunday of March to first Sunday of November, switching at 2:00 local. */
function newYorkOffsetHours(date: Date) {
  const year = date.getUTCFullYear()
  const start = Date.UTC(year, 2, nthSunday(year, 2, 2), 7)
  const end = Date.UTC(year, 10, nthSunday(year, 10, 1), 6)
  return date.getTime() >= start && date.getTime() < end ? -4 : -5
}

export function isUsMarketOpen(date = new Date()) {
  const local = new Date(date.getTime() + newYorkOffsetHours(date) * 3_600_000)
  const weekday = local.getUTCDay()
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes()
  return weekday >= 1 && weekday <= 5 && minutes >= 9 * 60 + 30 && minutes < 16 * 60
}
