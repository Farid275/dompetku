import { CATEGORIES, getCategory } from '../data/categories.js'
import { toISODate } from './format.js'

const HEADER = ['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Nominal']
const TYPE_LABEL = { income: 'Pemasukan', expense: 'Pengeluaran' }

// Excel menjalankan sel yang diawali = + - @ sebagai rumus; tanda petik membuatnya tetap teks.
const guard = (v) => (/^[=+\-@]/.test(v) ? `'${v}` : v)
const unguard = (v) => v.replace(/^'(?=[=+\-@])/, '')
const quote = (v) => `"${String(v).replaceAll('"', '""')}"`

export function toCSV(transactions) {
  const rows = transactions.map((t) => [
    t.date,
    TYPE_LABEL[t.type],
    getCategory(t.category).label,
    guard(t.note),
    t.amount,
  ])
  return [HEADER, ...rows].map((row) => row.map(quote).join(',')).join('\n')
}

/** Pecah teks CSV menjadi baris dan sel, termasuk sel bertanda kutip. Pemisah koma atau titik koma. */
function splitCSV(text) {
  const firstLine = text.slice(0, text.search(/\r?\n|$/))
  const separator = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ','
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === separator) {
      row.push(cell)
      cell = ''
    } else if (c === '\n') {
      rows.push([...row, cell])
      row = []
      cell = ''
    } else if (c !== '\r') cell += c
  }
  if (cell || row.length) rows.push([...row, cell])
  return rows.filter((r) => r.some((v) => v.trim()))
}

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00`)
  return !Number.isNaN(date.getTime()) && toISODate(date) === value
}

/** Baca CSV hasil ekspor Dompetku. Baris yang tidak sah dihitung di `skipped`. */
export function fromCSV(text) {
  const [header, ...lines] = splitCSV(text.replace(/^﻿/, ''))
  if (!header || HEADER.some((h, i) => header[i]?.trim().toLowerCase() !== h.toLowerCase())) {
    throw new Error('Berkas ini bukan hasil ekspor Dompetku.')
  }
  const rows = []
  let skipped = 0
  for (const [date, typeLabel, categoryLabel, note = '', rawAmount] of lines) {
    const type = Object.keys(TYPE_LABEL).find((k) => TYPE_LABEL[k] === typeLabel?.trim())
    const category = type && CATEGORIES[type].find((c) => c.label === categoryLabel?.trim())
    const amount = Number(rawAmount)
    if (!category || !isRealDate(date) || !Number.isFinite(amount) || amount <= 0) {
      skipped++
      continue
    }
    rows.push({ date, type, category: category.id, note: unguard(note), amount })
  }
  return { rows, skipped }
}

const keyOf = (t) => [t.date, t.type, t.category, t.note, t.amount].join('|')

/** Buang baris yang sudah ada, supaya berkas yang sama aman diimpor dua kali. */
export function withoutDuplicates(rows, existing) {
  const have = new Map()
  for (const t of existing) have.set(keyOf(t), (have.get(keyOf(t)) ?? 0) + 1)
  return rows.filter((t) => {
    const left = have.get(keyOf(t)) ?? 0
    if (left > 0) have.set(keyOf(t), left - 1)
    return left === 0
  })
}

export function downloadCSV(transactions) {
  const url = URL.createObjectURL(new Blob([`﻿${toCSV(transactions)}`], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `dompetku-${toISODate()}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
