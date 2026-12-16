import { formatMonth, shiftMonth } from '../lib/format.js'
import Icon from './Icon.jsx'

/** Nama bulan sebagai judul halaman, dengan panah untuk berpindah bulan. */
export default function MonthTitle({ month, thisMonth, onChange }) {
  const isLatest = month >= thisMonth
  return (
    <div className="month">
      <h1 aria-live="polite">{formatMonth(month)}</h1>
      <div className="month-nav">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(shiftMonth(month, -1))}
          aria-label="Bulan sebelumnya"
        >
          <Icon name="left" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(shiftMonth(month, 1))}
          disabled={isLatest}
          aria-label="Bulan berikutnya"
        >
          <Icon name="right" />
        </button>
        {!isLatest && (
          <button type="button" className="link" onClick={() => onChange(thisMonth)}>
            Ke bulan ini
          </button>
        )}
      </div>
    </div>
  )
}
