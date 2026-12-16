import { toISODate } from '../lib/format.js'
import { sortByDate } from '../lib/finance.js'

// [tanggal, jenis, kategori, nominal, catatan] untuk satu bulan biasa
const MONTHLY = [
  [1, 'income', 'gaji', 8_500_000, 'Gaji bulanan'],
  [2, 'expense', 'tagihan', 1_650_000, 'Sewa kos'],
  [3, 'expense', 'makan', 412_000, 'Belanja dapur'],
  [4, 'expense', 'transport', 50_000, 'Isi bensin'],
  [5, 'expense', 'tagihan', 285_000, 'Internet rumah'],
  [6, 'expense', 'makan', 86_000, 'Makan sama teman'],
  [8, 'expense', 'makan', 32_000, 'Kopi'],
  [9, 'expense', 'hiburan', 54_990, 'Langganan musik'],
  [10, 'expense', 'makan', 365_000, 'Belanja dapur'],
  [11, 'expense', 'transport', 50_000, 'Isi bensin'],
  [13, 'expense', 'kesehatan', 118_000, 'Vitamin dan obat'],
  [14, 'expense', 'tagihan', 200_000, 'Token listrik'],
  [15, 'expense', 'makan', 27_000, 'Makan siang'],
  [17, 'expense', 'makan', 390_000, 'Belanja dapur'],
  [18, 'expense', 'transport', 62_000, 'Ojek ke stasiun'],
  [20, 'expense', 'hiburan', 100_000, 'Nonton bioskop'],
  [22, 'expense', 'makan', 145_000, 'Traktir makan malam'],
  [24, 'expense', 'makan', 348_000, 'Belanja dapur'],
  [26, 'expense', 'transport', 50_000, 'Isi bensin'],
  [28, 'expense', 'belanja', 96_000, 'Perlengkapan mandi'],
]

// kejadian khusus, supaya tiap bulan punya cerita sendiri: [berapa bulan lalu, ...sama seperti di atas]
const ONE_OFF = [
  [0, 7, 'expense', 'belanja', 329_000, 'Kemeja kerja'],
  [0, 12, 'income', 'freelance', 2_500_000, 'Landing page klien'],
  [0, 15, 'expense', 'hiburan', 275_000, 'Tiket konser'],
  [1, 7, 'expense', 'pendidikan', 449_000, 'Kursus online'],
  [1, 12, 'expense', 'belanja', 780_000, 'Sepatu'],
  [1, 19, 'income', 'freelance', 1_800_000, 'Revisi website klien'],
  [2, 16, 'expense', 'belanja', 2_350_000, 'Monitor'],
  [2, 21, 'expense', 'kesehatan', 650_000, 'Periksa gigi'],
  [3, 25, 'income', 'investasi', 420_000, 'Dividen reksa dana'],
  [3, 12, 'expense', 'pendidikan', 185_000, 'Buku'],
  [4, 16, 'expense', 'hiburan', 1_900_000, 'Liburan akhir pekan'],
  [5, 11, 'income', 'freelance', 3_000_000, 'Aplikasi kasir'],
  [5, 23, 'expense', 'transport', 540_000, 'Servis motor'],
]

/** Transaksi contoh enam bulan terakhir. Tanggal yang belum terjadi tidak dibuat. */
export function createSampleTransactions(now = new Date()) {
  const today = toISODate(now)
  const rows = []
  const add = (monthsAgo, day, type, category, amount, note) => {
    const date = toISODate(new Date(now.getFullYear(), now.getMonth() - monthsAgo, day))
    if (date <= today) rows.push({ id: `contoh-${rows.length}`, type, category, amount, date, note })
  }
  for (let monthsAgo = 5; monthsAgo >= 0; monthsAgo--) {
    for (const [day, type, category, amount, note] of MONTHLY) {
      // harga belanja naik turun sedikit antar bulan; gaji dan tagihan tetap
      const varies = category === 'makan' || category === 'transport'
      const factor = varies ? 1 + (((monthsAgo * 3 + day) % 7) - 3) / 25 : 1
      add(monthsAgo, day, type, category, Math.round((amount * factor) / 500) * 500, note)
    }
  }
  for (const row of ONE_OFF) add(...row)
  return sortByDate(rows)
}

export const SAMPLE_LIMITS = {
  makan: 2_000_000,
  transport: 400_000,
  belanja: 400_000,
  tagihan: 2_200_000,
  hiburan: 300_000,
  kesehatan: 250_000,
  pendidikan: 300_000,
}

/** Data contoh dikenali dari awalan id-nya ('sample-' dari versi pertama aplikasi). */
export function isSample(transaction) {
  return /^(contoh|sample)-/.test(transaction.id)
}
