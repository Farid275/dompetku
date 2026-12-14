import { useState } from 'react'
import { CATEGORIES } from '../data/categories.js'
import { toISODate } from '../utils/format.js'

function emptyForm() {
  return { type: 'expense', amount: '', category: CATEGORIES.expense[0].id, date: toISODate(), note: '' }
}

export default function TransactionForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (initial ? { ...initial, amount: String(initial.amount) } : emptyForm()))
  const [error, setError] = useState('')
  const isEditing = Boolean(initial)

  function update(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value }
      // ganti jenis -> pilih kategori pertama dari jenis tersebut
      if (field === 'type') next.category = CATEGORIES[value][0].id
      return next
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const amount = Number(form.amount)
    if (!Number.isFinite(amount) || amount <= 0) return setError('Nominal harus lebih dari 0.')
    if (!form.date) return setError('Tanggal wajib diisi.')
    if (form.date > toISODate()) return setError('Tanggal tidak boleh di masa depan.')

    setError('')
    onSubmit({ ...form, amount, note: form.note.trim() })
    if (!isEditing) setForm((f) => ({ ...emptyForm(), type: f.type, category: f.category, date: f.date }))
  }

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate>
      <h2>{isEditing ? 'Edit transaksi' : 'Tambah transaksi'}</h2>

      <div className="segmented" role="radiogroup" aria-label="Jenis transaksi">
        {[
          ['expense', 'Pengeluaran'],
          ['income', 'Pemasukan'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={form.type === value}
            className={form.type === value ? `active ${value}` : ''}
            onClick={() => update('type', value)}
          >
            {label}
          </button>
        ))}
      </div>

      <label>
        Nominal (Rp)
        <input
          type="number"
          inputMode="numeric"
          min="1"
          step="1000"
          placeholder="50000"
          value={form.amount}
          onChange={(e) => update('amount', e.target.value)}
          required
        />
      </label>

      <label>
        Kategori
        <select value={form.category} onChange={(e) => update('category', e.target.value)}>
          {CATEGORIES[form.type].map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Tanggal
        <input type="date" max={toISODate()} value={form.date} onChange={(e) => update('date', e.target.value)} required />
      </label>

      <label>
        Catatan <span className="muted">(opsional)</span>
        <input
          type="text"
          maxLength={80}
          placeholder="mis. Makan siang"
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
        />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        {isEditing && (
          <button type="button" className="btn ghost" onClick={onCancel}>
            Batal
          </button>
        )}
        <button type="submit" className="btn primary">
          {isEditing ? 'Simpan perubahan' : 'Tambah'}
        </button>
      </div>
    </form>
  )
}
