import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromCSV, toCSV, withoutDuplicates } from '../src/lib/csv.js'
import { budgetStatus, cumulativeExpense, expenseByCategory, monthProgress, niceTicks, sumBy } from '../src/lib/finance.js'
import { daysInMonth, formatDay, formatRupiah, formatSigned, shiftMonth } from '../src/lib/format.js'
import { parseEntry } from '../src/lib/parse.js'
import { createSampleTransactions } from '../src/data/sample.js'

const TODAY = '2026-12-16'
const parse = (text) => parseEntry(text, TODAY)

test('catat cepat: nominal dan kategori', () => {
  assert.deepEqual(parse('makan siang 25rb'), {
    type: 'expense', category: 'makan', amount: 25_000, date: TODAY, note: 'Makan siang',
  })
  const amounts = {
    'kopi 25.000': 25_000, 'kopi 25000': 25_000, 'kopi Rp 25.000': 25_000, 'kopi rp25rb': 25_000,
    'kopi 25k': 25_000, 'kopi 25 ribu': 25_000, 'gaji 8,5jt': 8_500_000, 'gaji 8.5 juta': 8_500_000,
    'gaji 1.250rb': 1_250_000, 'kos 1.650.000,00': 1_650_000, '2 kopi 30rb': 30_000, 'beli 3 buku 120.000': 120_000,
  }
  for (const [text, amount] of Object.entries(amounts)) assert.equal(parse(text)?.amount, amount, text)
  assert.equal(parse('2 kopi 30rb').note, '2 kopi')
  assert.equal(parse('gaji 8,5jt').type, 'income')
  assert.equal(parse('sesuatu 10rb').category, 'lainnya-keluar')
  assert.deepEqual([parse('+50rb dari ibu').type, parse('+50rb dari ibu').category], ['income', 'lainnya-masuk'])
})

test('catat cepat: tanggal', () => {
  assert.equal(parse('bensin 50rb kemarin').date, '2026-12-15')
  assert.equal(parse('bensin 50rb kemarin lusa').date, '2026-12-14')
  assert.equal(parse('bensin 50rb tgl 3').date, '2026-12-03')
  assert.equal(parse('bensin 50rb tgl 28').date, '2026-11-28')
  assert.equal(parse('bensin 50rb tgl 3').note, 'Bensin')
  assert.equal(parseEntry('kopi 10rb kemarin', '2027-01-01').date, '2026-12-31')
})

test('catat cepat: tanpa nominal tidak menghasilkan apa-apa', () => {
  for (const text of ['', '   ', 'makan siang', 'kopi 0']) assert.equal(parse(text), null, text)
})

test('format', () => {
  assert.equal(formatRupiah(2_500_000), 'Rp2.500.000')
  assert.equal(formatRupiah(-50_000), '−Rp50.000')
  assert.equal(formatSigned('expense', 25_000), '−Rp25.000')
  assert.equal(shiftMonth('2026-01', -1), '2025-12')
  assert.equal(daysInMonth('2028-02'), 29)
  assert.equal(formatDay('2026-12-15', TODAY), 'Kemarin')
})

test('perhitungan', () => {
  const tx = [
    { type: 'income', category: 'gaji', amount: 100, date: '2026-12-01' },
    { type: 'expense', category: 'makan', amount: 30, date: '2026-12-02' },
    { type: 'expense', category: 'belanja', amount: 50, date: '2026-12-04' },
    { type: 'expense', category: 'makan', amount: 10, date: '2026-11-04' },
  ]
  assert.equal(sumBy(tx, 'expense'), 90)
  assert.deepEqual(cumulativeExpense(tx, '2026-12').slice(0, 5), [0, 30, 30, 80, 80])
  assert.equal(cumulativeExpense(tx, '2026-12').length, 31)
  assert.deepEqual(expenseByCategory(tx).map((c) => c.id), ['belanja', 'makan'])
  assert.deepEqual(monthProgress('2026-12', TODAY), { days: 31, elapsed: 16, left: 16, isCurrent: true })
  assert.equal(monthProgress('2026-11', TODAY).left, 0)
  assert.deepEqual([[1, 0], [79, 100], [80, 100], [100, 100], [101, 100]].map((a) => budgetStatus(...a)), ['none', 'ok', 'near', 'near', 'over'])
})

test('angka sumbu grafik bulat dan menampung nilai terbesar', () => {
  assert.deepEqual(niceTicks(6_200_000), [0, 2_000_000, 4_000_000, 6_000_000, 8_000_000])
  for (const max of [1, 37_000, 999_999, 5_850_000, 1e9]) {
    const ticks = niceTicks(max)
    assert.ok(ticks.at(-1) >= max && ticks.length <= 5, String(max))
  }
  assert.deepEqual(niceTicks(0), [0])
})

test('CSV bolak-balik tanpa kehilangan data', () => {
  const tx = [
    { date: '2026-12-01', type: 'expense', category: 'makan', note: 'Nasi "padang", dua\nbungkus', amount: 50_000 },
    { date: '2026-12-02', type: 'income', category: 'lainnya-masuk', note: '=1+1', amount: 10_000 },
  ]
  assert.deepEqual(fromCSV(`﻿${toCSV(tx)}`), { rows: tx, skipped: 0 })
  assert.deepEqual(withoutDuplicates(tx, tx), [])
  assert.equal(withoutDuplicates([tx[0], tx[0]], [tx[0]]).length, 1)
  assert.throws(() => fromCSV('a,b,c\n1,2,3'))
  assert.equal(fromCSV('Tanggal;Jenis;Kategori;Catatan;Nominal\n2026-02-31;Pengeluaran;Belanja;x;1\n2026-02-01;Pengeluaran;Belanja;x;1').skipped, 1)
})

test('data contoh tidak melewati hari ini', () => {
  const rows = createSampleTransactions(new Date(2026, 11, 16))
  assert.ok(rows.every((t) => t.date <= TODAY))
  assert.equal(new Set(rows.map((t) => t.id)).size, rows.length)
})
