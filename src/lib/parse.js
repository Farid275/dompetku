import { toISODate } from './format.js'

// Kata yang membuat kategori tertebak. Dicek berurutan, yang pertama cocok dipakai.
const KEYWORDS = [
  ['income', 'gaji', ['gaji', 'gajian', 'thr', 'bonus', 'upah']],
  ['income', 'freelance', ['freelance', 'klien', 'honor', 'fee', 'proyek', 'projek']],
  ['income', 'investasi', ['dividen', 'bunga', 'reksa', 'saham', 'kupon']],
  ['income', 'lainnya-masuk', ['dapat', 'terima', 'refund', 'cashback', 'hadiah', 'jual']],
  [
    'expense',
    'tagihan',
    [
      'kos',
      'kost',
      'listrik',
      'internet',
      'wifi',
      'pulsa',
      'kuota',
      'pdam',
      'sewa',
      'kontrakan',
      'cicilan',
      'bpjs',
      'token',
      'tagihan',
      'pajak',
    ],
  ],
  [
    'expense',
    'transport',
    [
      'bensin',
      'pertamax',
      'pertalite',
      'ojol',
      'ojek',
      'gojek',
      'gocar',
      'goride',
      'grab',
      'parkir',
      'tol',
      'kereta',
      'krl',
      'mrt',
      'bus',
      'busway',
      'angkot',
      'taksi',
      'travel',
      'pesawat',
      'servis',
      'transport',
    ],
  ],
  ['expense', 'kesehatan', ['obat', 'dokter', 'apotek', 'vitamin', 'klinik', 'gigi', 'gym', 'masker']],
  ['expense', 'pendidikan', ['buku', 'kursus', 'kuliah', 'spp', 'ukt', 'kelas', 'fotokopi', 'seminar', 'les']],
  [
    'expense',
    'hiburan',
    [
      'film',
      'bioskop',
      'nonton',
      'netflix',
      'spotify',
      'konser',
      'game',
      'steam',
      'liburan',
      'karaoke',
      'futsal',
      'streaming',
    ],
  ],
  [
    'expense',
    'makan',
    [
      'makan',
      'minum',
      'sarapan',
      'kopi',
      'ngopi',
      'teh',
      'nasi',
      'bakso',
      'mie',
      'ayam',
      'sate',
      'soto',
      'warteg',
      'jajan',
      'camilan',
      'snack',
      'roti',
      'galon',
      'dapur',
      'sayur',
      'beras',
      'gofood',
      'grabfood',
      'shopeefood',
      'resto',
      'kafe',
      'cafe',
      'martabak',
      'gorengan',
      'boba',
    ],
  ],
  [
    'expense',
    'belanja',
    [
      'belanja',
      'baju',
      'kaos',
      'celana',
      'sepatu',
      'tas',
      'jaket',
      'shopee',
      'tokopedia',
      'lazada',
      'sabun',
      'sampo',
      'skincare',
      'kabel',
      'kemeja',
    ],
  ],
]

const UNIT = { rb: 1_000, ribu: 1_000, k: 1_000, jt: 1_000_000, juta: 1_000_000 }
const AMOUNT =
  /(?:\brp\.?\s*)?(?<![\w.,])(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?(?![\w])|\brp\.?\s*(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?(?![\w])/gi

/** "25.000" -> 25000; dengan satuan, titik/koma adalah desimal: "1,5" + "jt" -> 1500000. */
function toNumber(digits, unit) {
  const clean = digits.replace(/[.,]+$/, '')
  if (unit) {
    const factor = UNIT[unit.toLowerCase()]
    const isGrouped = /^\d{1,3}([.,]\d{3})+$/.test(clean)
    return Math.round(Number(isGrouped ? clean.replace(/[.,]/g, '') : clean.replace(',', '.')) * factor)
  }
  const whole = clean.replace(/,\d{1,2}$/, '')
  return Number(whole.replace(/[.,]/g, ''))
}

function findAmount(text) {
  const found = [...text.matchAll(AMOUNT)]
    .map((m) => {
      const unit = m[2] ?? m[4]
      return { raw: m[0], index: m.index, unit, value: toNumber(m[1] ?? m[3], unit) }
    })
    .filter((m) => Number.isFinite(m.value) && m.value > 0)
  // "2 kopi 30rb": angka bersatuan lebih mungkin nominal; kalau seri, ambil yang terbesar
  found.sort((a, b) => Boolean(b.unit) - Boolean(a.unit) || b.value - a.value)
  return found[0] ?? null
}

/** Cari tanggal dalam kalimat: "kemarin", "hari ini", atau "tgl 12". */
function findDate(text, today) {
  const now = new Date(`${today}T00:00:00`)
  const shift = (days) => toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days))

  let m = text.match(/\bkemarin lusa\b/i)
  if (m) return { raw: m[0], date: shift(2) }
  m = text.match(/\b(kemarin|kemaren|semalam)\b/i)
  if (m) return { raw: m[0], date: shift(1) }
  m = text.match(/\b(hari ini|barusan|tadi)\b/i)
  if (m) return { raw: m[0], date: today }
  m = text.match(/\b(?:tgl|tanggal)\s*(\d{1,2})\b/i)
  if (m) {
    const day = Number(m[1])
    // tanggal yang belum lewat bulan ini berarti bulan lalu
    const monthBack = day > now.getDate() ? 1 : 0
    const date = new Date(now.getFullYear(), now.getMonth() - monthBack, day)
    if (day >= 1 && date.getDate() === day) return { raw: m[0], date: toISODate(date) }
  }
  return null
}

function guessCategory(text) {
  const words = new Set(text.toLowerCase().match(/[\p{L}]+/gu) ?? [])
  for (const [type, category, keys] of KEYWORDS) {
    if (keys.some((k) => words.has(k))) return { type, category }
  }
  return { type: 'expense', category: 'lainnya-keluar' }
}

/**
 * Ubah satu kalimat menjadi transaksi.
 * "makan siang 25rb kemarin" -> { type: 'expense', category: 'makan', amount: 25000, note: 'Makan siang', date }
 * Mengembalikan null kalau tidak ada nominal yang bisa dibaca.
 */
export function parseEntry(input, today = toISODate()) {
  let text = input.trim()
  if (!text) return null

  const when = findDate(text, today)
  if (when) text = text.replace(when.raw, ' ')

  const amount = findAmount(text)
  if (!amount) return null
  const isPlus = /^\s*\+/.test(text)
  text = `${text.slice(0, amount.index)} ${text.slice(amount.index + amount.raw.length)}`

  const guess = guessCategory(text)
  const type = isPlus ? 'income' : guess.type
  const category = isPlus && guess.type !== 'income' ? 'lainnya-masuk' : guess.category
  const note = text.replace(/[+]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)

  return {
    type,
    category,
    amount: amount.value,
    date: when?.date ?? today,
    note: note ? note[0].toUpperCase() + note.slice(1) : '',
  }
}
