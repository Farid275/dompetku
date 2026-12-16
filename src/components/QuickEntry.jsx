import { useState } from 'react'
import { getCategory } from '../data/categories.js'
import { formatDay, formatSigned } from '../lib/format.js'
import { parseEntry } from '../lib/parse.js'

/** Catat satu transaksi dengan satu kalimat: "makan siang 25rb kemarin" lalu Enter. */
export default function QuickEntry({ onSubmit, onOpenForm }) {
  const [text, setText] = useState('')
  const entry = parseEntry(text)

  function handleSubmit(e) {
    e.preventDefault()
    if (!entry) return
    onSubmit(entry)
    setText('')
  }

  return (
    <form className="quick" onSubmit={handleSubmit}>
      <label htmlFor="quick">Catat cepat</label>
      <input
        id="quick"
        type="text"
        autoComplete="off"
        enterKeyHint="done"
        maxLength={120}
        placeholder="makan siang 25rb"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby="quick-hint"
      />
      <p id="quick-hint" className="quick-hint" data-ready={entry ? '' : undefined} aria-live="polite">
        {entry ? (
          <>
            <span className={entry.type}>{formatSigned(entry.type, entry.amount)}</span>
            <span>{getCategory(entry.category).label}</span>
            <span>{formatDay(entry.date)}</span>
            <button type="submit" className="link">
              Simpan
            </button>
            <button
              type="button"
              className="link quiet"
              onClick={() => {
                onOpenForm(entry)
                setText('')
              }}
            >
              Ubah dulu
            </button>
          </>
        ) : text.trim() ? (
          'Tambahkan nominalnya, misalnya 25rb atau 1,5jt.'
        ) : (
          'Tulis seperti mengirim pesan. Kategori dan tanggalnya ditebak otomatis.'
        )}
      </p>
    </form>
  )
}
