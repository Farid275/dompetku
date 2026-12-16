import { useState } from 'react'
import { CATEGORIES } from '../data/categories.js'
import { toISODate } from '../lib/format.js'
import Modal from './Modal.jsx'
import MoneyInput from './MoneyInput.jsx'

const TYPES = [
  ['expense', 'Pengeluaran'],
  ['income', 'Pemasukan'],
]

/** Form tambah dan ubah. `initial` dengan id berarti mengubah transaksi yang sudah ada. */
export default function EntryDialog({ initial, closing, onSubmit, onDelete, onClose }) {
  const today = toISODate()
  const isEditing = Boolean(initial?.id)
  const [form, setForm] = useState(() => ({
    type: 'expense',
    category: CATEGORIES.expense[0].id,
    amount: 0,
    date: today,
    note: '',
    ...initial,
  }))
  const [errors, setErrors] = useState({})

  function update(change) {
    setForm((f) => ({ ...f, ...change }))
    setErrors({})
  }

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!form.amount) next.amount = 'Isi nominalnya dulu.'
    if (!form.date) next.date = 'Pilih tanggalnya dulu.'
    else if (form.date > today) next.date = 'Tanggalnya belum terjadi. Pilih hari ini atau sebelumnya.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return document.getElementById(`entry-${first}`)?.focus()
    onSubmit({ ...form, note: form.note.trim() })
  }

  return (
    <Modal title={isEditing ? 'Ubah transaksi' : 'Catat transaksi'} onClose={onClose} closing={closing}>
      <form className="entry" onSubmit={handleSubmit} noValidate>
        <fieldset className="switch" data-type={form.type}>
          <legend className="sr-only">Jenis transaksi</legend>
          {TYPES.map(([value, label]) => (
            <label key={value} className={value}>
              <input
                type="radio"
                name="type"
                checked={form.type === value}
                onChange={() => update({ type: value, category: CATEGORIES[value][0].id })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="entry-amount">Nominal</label>
          <div className="amount-box">
            <span aria-hidden="true">Rp</span>
            <MoneyInput
              id="entry-amount"
              data-autofocus
              value={form.amount}
              onChange={(amount) => update({ amount })}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'err-amount' : undefined}
            />
          </div>
          {errors.amount && (
            <p id="err-amount" className="error" role="alert">
              {errors.amount}
            </p>
          )}
        </div>

        <fieldset className="field">
          <legend>Kategori</legend>
          <div className="choices">
            {CATEGORIES[form.type].map((c) => (
              <label key={c.id}>
                <input
                  type="radio"
                  name="category"
                  checked={form.category === c.id}
                  onChange={() => update({ category: c.id })}
                />
                <span>{c.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field-pair">
          <div className="field">
            <label htmlFor="entry-date">Tanggal</label>
            <input
              id="entry-date"
              type="date"
              max={today}
              value={form.date}
              onChange={(e) => update({ date: e.target.value })}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'err-date' : undefined}
            />
          </div>
          <div className="field">
            <label htmlFor="entry-note">Catatan</label>
            <input
              id="entry-note"
              type="text"
              maxLength={80}
              autoComplete="off"
              placeholder="Boleh dikosongkan"
              value={form.note}
              onChange={(e) => update({ note: e.target.value })}
            />
          </div>
          {errors.date && (
            <p id="err-date" className="error" role="alert">
              {errors.date}
            </p>
          )}
        </div>

        <div className="entry-actions">
          {isEditing && (
            <button type="button" className="btn danger" onClick={() => onDelete(initial)}>
              Hapus
            </button>
          )}
          <button type="submit" className="btn primary">
            {isEditing ? 'Simpan perubahan' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
