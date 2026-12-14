import { toISODate } from '../utils/format.js'

/** Tanggal ke-`day` pada `monthsAgo` bulan lalu, dibatasi agar tidak melewati hari ini. */
function dateIn(monthsAgo, day) {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day)
  return toISODate(d > now ? now : d)
}

const TEMPLATE = [
  { type: 'income', category: 'gaji', amount: 8_500_000, day: 1, note: 'Gaji bulanan' },
  { type: 'expense', category: 'tagihan', amount: 1_750_000, day: 2, note: 'Sewa kos' },
  { type: 'expense', category: 'tagihan', amount: 350_000, day: 3, note: 'Listrik & internet' },
  { type: 'expense', category: 'makan', amount: 1_200_000, day: 5, note: 'Belanja dapur' },
  { type: 'expense', category: 'transport', amount: 450_000, day: 7, note: 'Bensin & ojol' },
  { type: 'expense', category: 'hiburan', amount: 180_000, day: 12, note: 'Langganan streaming' },
  { type: 'expense', category: 'makan', amount: 650_000, day: 15, note: 'Makan di luar' },
  { type: 'expense', category: 'belanja', amount: 520_000, day: 18, note: 'Pakaian' },
  { type: 'expense', category: 'kesehatan', amount: 150_000, day: 22, note: 'Vitamin' },
]

const EXTRAS = [
  { monthsAgo: 0, type: 'income', category: 'freelance', amount: 2_500_000, day: 10, note: 'Proyek landing page' },
  { monthsAgo: 1, type: 'income', category: 'freelance', amount: 1_800_000, day: 14, note: 'Revisi website klien' },
  { monthsAgo: 1, type: 'expense', category: 'pendidikan', amount: 400_000, day: 9, note: 'Kursus online' },
  { monthsAgo: 2, type: 'expense', category: 'belanja', amount: 2_300_000, day: 20, note: 'Monitor baru' },
  { monthsAgo: 3, type: 'income', category: 'investasi', amount: 600_000, day: 25, note: 'Dividen reksa dana' },
  { monthsAgo: 4, type: 'expense', category: 'hiburan', amount: 900_000, day: 16, note: 'Tiket konser' },
  { monthsAgo: 5, type: 'income', category: 'freelance', amount: 3_000_000, day: 11, note: 'Aplikasi kasir UMKM' },
]

/** Data contoh 6 bulan terakhir supaya dashboard langsung terisi saat pertama dibuka. */
export function createSampleTransactions() {
  const rows = []
  for (let monthsAgo = 5; monthsAgo >= 0; monthsAgo--) {
    // variasi kecil per bulan supaya grafik tidak datar
    const factor = 1 + ((monthsAgo * 7) % 5) / 20
    for (const t of TEMPLATE) {
      const amount = t.type === 'income' ? t.amount : Math.round((t.amount * factor) / 1000) * 1000
      rows.push({ ...t, amount, date: dateIn(monthsAgo, t.day) })
    }
  }
  for (const e of EXTRAS) rows.push({ ...e, date: dateIn(e.monthsAgo, e.day) })

  return rows
    .map(({ day, monthsAgo, ...t }, i) => ({ id: `sample-${i}`, ...t }))
    .sort((a, b) => b.date.localeCompare(a.date))
}
