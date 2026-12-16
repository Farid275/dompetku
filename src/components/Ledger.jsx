import { useMemo } from 'react'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { downloadCSV } from '../lib/csv.js'
import { inMonth, sumBy } from '../lib/finance.js'
import { formatDay, formatMonth, formatRupiah } from '../lib/format.js'
import Icon from './Icon.jsx'
import TransactionRow from './TransactionRow.jsx'

export const NO_FILTER = { search: '', type: 'all', category: 'all', allMonths: false }

// di atas jumlah ini baris tidak dianimasikan satu per satu, supaya tetap ringan
const MAX_MOVING = 60

function groupByDate(list) {
  const groups = new Map()
  for (const t of list) {
    if (!groups.has(t.date)) groups.set(t.date, [])
    groups.get(t.date).push(t)
  }
  return [...groups]
}

export default function Ledger({ transactions, month, filter, newId, onFilter, onOpen }) {
  const set = (change) => onFilter({ ...filter, ...change })
  const { search, type, category, allMonths } = filter

  const list = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (allMonths ? transactions : inMonth(transactions, month)).filter(
      (t) =>
        (type === 'all' || t.type === type) &&
        (category === 'all' || t.category === category) &&
        (!q || `${t.note} ${getCategory(t.category).label}`.toLowerCase().includes(q)),
    )
  }, [transactions, month, search, type, category, allMonths])

  const income = sumBy(list, 'income')
  const expense = sumBy(list, 'expense')
  const moves = list.length <= MAX_MOVING
  const isFiltered = Boolean(search.trim()) || type !== 'all' || category !== 'all'

  return (
    <>
      <div className="tools">
        <div className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Cari catatan"
            value={search}
            onChange={(e) => set({ search: e.target.value })}
            aria-label="Cari transaksi"
          />
        </div>
        <select
          value={type === 'all' ? category : category === 'all' ? `type:${type}` : category}
          onChange={(e) => {
            const v = e.target.value
            if (v.startsWith('type:')) set({ type: v.slice(5), category: 'all' })
            else set({ type: 'all', category: v })
          }}
          aria-label="Saring kategori"
        >
          <option value="all">Semua kategori</option>
          <option value="type:expense">Semua pengeluaran</option>
          <option value="type:income">Semua pemasukan</option>
          <optgroup label="Pengeluaran">
            {CATEGORIES.expense.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Pemasukan">
            {CATEGORIES.income.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </optgroup>
        </select>
        <label className="check">
          <input type="checkbox" checked={allMonths} onChange={(e) => set({ allMonths: e.target.checked })} />
          Semua bulan
        </label>
        <button type="button" className="btn" onClick={() => downloadCSV(list)} disabled={!list.length}>
          Ekspor CSV
        </button>
      </div>

      <p className="tally" aria-live="polite">
        <span>
          {list.length} transaksi {allMonths ? 'di semua bulan' : `di ${formatMonth(month, { month: 'long' })}`}
        </span>
        {income > 0 && <span className="income">+{formatRupiah(income)}</span>}
        {expense > 0 && <span className="expense">−{formatRupiah(expense)}</span>}
        {isFiltered && (
          <button type="button" className="link" onClick={() => onFilter({ ...NO_FILTER, allMonths })}>
            Hapus saringan
          </button>
        )}
      </p>

      {list.length ? (
        <div className="ledger">
          {groupByDate(list).map(([date, rows]) => (
            <section key={date} className="day" aria-label={formatDay(date)}>
              <h2 data-moves={moves || undefined} style={{ '--move': `day-${date}` }}>
                {formatDay(date)}
              </h2>
              <ul className="rows">
                {rows.map((t) => (
                  <TransactionRow key={t.id} transaction={t} isNew={t.id === newId} moves={moves} onOpen={onOpen} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="empty">
          {isFiltered ? 'Tidak ada transaksi yang cocok dengan saringan ini.' : 'Belum ada transaksi di bulan ini.'}
        </p>
      )}
    </>
  )
}
