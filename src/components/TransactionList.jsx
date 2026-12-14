import { useMemo, useState } from 'react'
import { CATEGORIES, getCategory } from '../data/categories.js'
import { formatDate, formatRupiah } from '../utils/format.js'

function toCSV(rows) {
  const escape = (v) => `"${String(v).replaceAll('"', '""')}"`
  const header = ['Tanggal', 'Jenis', 'Kategori', 'Catatan', 'Nominal']
  const lines = rows.map((t) =>
    [t.date, t.type === 'income' ? 'Pemasukan' : 'Pengeluaran', getCategory(t.category).label, t.note, t.amount]
      .map(escape)
      .join(','),
  )
  return [header.map(escape).join(','), ...lines].join('\n')
}

function downloadCSV(rows) {
  const blob = new Blob([`﻿${toCSV(rows)}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `dompetku-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function TransactionList({ transactions, editingId, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('all')

  const categoryOptions = type === 'all' ? [...CATEGORIES.income, ...CATEGORIES.expense] : CATEGORIES[type]

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions.filter(
      (t) =>
        (type === 'all' || t.type === type) &&
        (category === 'all' || t.category === category) &&
        (!q || t.note.toLowerCase().includes(q) || getCategory(t.category).label.toLowerCase().includes(q)),
    )
  }, [transactions, search, type, category])

  return (
    <section className="panel list-panel">
      <div className="panel-head">
        <h2>
          Transaksi <span className="muted">({filtered.length})</span>
        </h2>
        <button className="btn ghost small" onClick={() => downloadCSV(filtered)} disabled={!filtered.length}>
          Ekspor CSV
        </button>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Cari catatan atau kategori…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Cari transaksi"
        />
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setCategory('all')
          }}
          aria-label="Filter jenis"
        >
          <option value="all">Semua jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter kategori">
          <option value="all">Semua kategori</option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="empty">Belum ada transaksi yang cocok.</p>
      ) : (
        <ul className="tx-list">
          {filtered.map((t) => {
            const cat = getCategory(t.category)
            return (
              <li key={t.id} className={t.id === editingId ? 'editing' : ''}>
                <span className="dot" style={{ background: cat.color }} aria-hidden="true" />
                <div className="tx-main">
                  <strong>{t.note || cat.label}</strong>
                  <span className="muted">
                    {cat.label} · {formatDate(t.date)}
                  </span>
                </div>
                <span className={`tx-amount ${t.type}`}>
                  {t.type === 'income' ? '+' : '−'}
                  {formatRupiah(t.amount)}
                </span>
                <div className="tx-actions">
                  <button className="icon-btn" onClick={() => onEdit(t)} aria-label={`Edit ${t.note || cat.label}`}>
                    ✎
                  </button>
                  <button
                    className="icon-btn danger"
                    onClick={() => onDelete(t)}
                    aria-label={`Hapus ${t.note || cat.label}`}
                  >
                    ✕
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
