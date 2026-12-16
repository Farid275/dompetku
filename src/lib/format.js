const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })

/** 2500000 -> "2.500.000" */
export function formatNumber(value) {
  return rupiah.format(value)
}

/** 2500000 -> "Rp2.500.000", -50000 -> "−Rp50.000" */
export function formatRupiah(value) {
  return `${value < 0 ? '−' : ''}Rp${rupiah.format(Math.abs(value))}`
}

/** Selalu memakai tanda, untuk baris transaksi: "+Rp8.500.000" atau "−Rp25.000". */
export function formatSigned(type, amount) {
  return `${type === 'income' ? '+' : '−'}Rp${rupiah.format(amount)}`
}

/** 2500000 -> "2,5 jt" */
export function formatCompact(value) {
  return compact.format(value).replace(' ', ' ')
}

/** Tanggal lokal sebagai "YYYY-MM-DD" (tanpa geser zona waktu seperti toISOString). */
export function toISODate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function monthKeyOf(isoDate) {
  return isoDate.slice(0, 7)
}

/** shiftMonth("2026-01", -1) -> "2025-12" */
export function shiftMonth(monthKey, by) {
  const [y, m] = monthKey.split('-').map(Number)
  return monthKeyOf(toISODate(new Date(y, m - 1 + by, 1)))
}

export function daysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

/** "2026-12" -> "Desember 2026"; pilihan lain lewat `options`. */
export function formatMonth(monthKey, options = { month: 'long', year: 'numeric' }) {
  const [y, m] = monthKey.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', options)
}

/** "Hari ini", "Kemarin", atau "Sen, 14 Des" (tahun ditulis kalau bukan tahun ini). */
export function formatDay(isoDate, today = toISODate()) {
  if (isoDate === today) return 'Hari ini'
  const now = new Date(`${today}T00:00:00`)
  if (isoDate === toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Kemarin'
  const sameYear = isoDate.slice(0, 4) === today.slice(0, 4)
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}
