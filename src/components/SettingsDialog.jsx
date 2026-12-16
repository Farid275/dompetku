import { useRef, useState } from 'react'
import Modal from './Modal.jsx'

const THEMES = [
  ['light', 'Terang'],
  ['dark', 'Gelap'],
  ['system', 'Ikuti perangkat'],
]

export default function SettingsDialog({
  theme,
  count,
  closing,
  onTheme,
  onExport,
  onImport,
  onSample,
  onClear,
  onClose,
}) {
  const file = useRef(null)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const picked = e.target.files[0]
    e.target.value = ''
    if (!picked) return
    try {
      onImport(await picked.text())
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title="Pengaturan dan data" onClose={onClose} closing={closing}>
      <fieldset className="field">
        <legend>Tampilan</legend>
        <div className="choices">
          {THEMES.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="theme"
                checked={theme === value}
                onChange={(e) => onTheme(value, e.target.parentElement)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="data">
        <h3>Data</h3>
        <p>
          {count} transaksi tersimpan di browser ini saja dan tidak dikirim ke mana pun. Ekspor sesekali supaya punya
          cadangan.
        </p>
        <ul>
          <li>
            <button type="button" onClick={onExport} disabled={!count}>
              Ekspor semua ke CSV
            </button>
          </li>
          <li>
            <button type="button" onClick={() => file.current.click()}>
              Impor dari CSV
            </button>
            <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={handleFile} />
          </li>
          <li>
            <button type="button" onClick={onSample}>
              Ganti dengan data contoh
            </button>
          </li>
          <li>
            <button type="button" className="danger" onClick={onClear} disabled={!count}>
              Hapus semua data
            </button>
          </li>
        </ul>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
