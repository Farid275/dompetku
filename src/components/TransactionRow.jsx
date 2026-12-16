import { getCategory } from '../data/categories.js'
import { formatSigned } from '../lib/format.js'

/** Satu baris transaksi. Seluruh barisnya bisa diklik untuk mengubah. */
export default function TransactionRow({ transaction: t, detail, isNew, moves = true, onOpen }) {
  const category = getCategory(t.category).label
  return (
    <li className={isNew ? 'is-new' : undefined} data-moves={moves || undefined} style={{ '--move': `tx-${t.id}` }}>
      <button type="button" className="row" onClick={() => onOpen(t)}>
        <span className="row-note">{t.note || category}</span>
        <span className="row-detail">{detail ?? category}</span>
        <span className={`row-amount ${t.type}`}>{formatSigned(t.type, t.amount)}</span>
      </button>
    </li>
  )
}
