import { daysInMonth, monthKeyOf } from './format.js'

export function sumBy(transactions, type) {
  return transactions.reduce((total, t) => (t.type === type ? total + t.amount : total), 0)
}

export function inMonth(transactions, monthKey) {
  return transactions.filter((t) => monthKeyOf(t.date) === monthKey)
}

export function sortByDate(list) {
  return [...list].sort((a, b) => b.date.localeCompare(a.date))
}

/** Total pengeluaran per kategori, terbesar di atas: [{ id, total }]. */
export function expenseByCategory(transactions) {
  const totals = new Map()
  for (const t of transactions) {
    if (t.type === 'expense') totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount)
  }
  return [...totals].map(([id, total]) => ({ id, total })).sort((a, b) => b.total - a.total)
}

/** Pengeluaran menumpuk dari tanggal 1 sampai akhir bulan. Indeks 0 = tanggal 1. */
export function cumulativeExpense(transactions, monthKey) {
  const perDay = new Array(daysInMonth(monthKey)).fill(0)
  for (const t of transactions) {
    if (t.type === 'expense' && monthKeyOf(t.date) === monthKey) perDay[Number(t.date.slice(8, 10)) - 1] += t.amount
  }
  let running = 0
  return perDay.map((amount) => (running += amount))
}

/**
 * Posisi sebuah bulan terhadap hari ini.
 * `elapsed` = jumlah hari yang sudah berjalan, `left` = sisa hari termasuk hari ini.
 */
export function monthProgress(monthKey, today) {
  const days = daysInMonth(monthKey)
  const current = monthKeyOf(today)
  if (monthKey < current) return { days, elapsed: days, left: 0, isCurrent: false }
  const day = Number(today.slice(8, 10))
  return { days, elapsed: day, left: days - day + 1, isCurrent: true }
}

/** Angka sumbu yang bulat: niceTicks(6_200_000) -> [0, 2jt, 4jt, 6jt, 8jt]. */
export function niceTicks(max, count = 4) {
  if (max <= 0) return [0]
  const rough = max / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough)
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

export function totalLimit(limits) {
  return Object.values(limits).reduce((a, b) => a + (b || 0), 0)
}

/** Status satu anggaran: 'none' | 'ok' | 'near' (>= 80%) | 'over'. */
export function budgetStatus(spent, limit) {
  if (!limit) return 'none'
  if (spent > limit) return 'over'
  return spent / limit >= 0.8 ? 'near' : 'ok'
}
