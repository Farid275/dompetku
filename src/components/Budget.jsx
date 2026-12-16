import { CATEGORIES } from '../data/categories.js'
import { budgetStatus, expenseByCategory, inMonth, totalLimit } from '../lib/finance.js'
import { formatRupiah } from '../lib/format.js'
import Amount from './Amount.jsx'
import Icon from './Icon.jsx'
import MoneyInput from './MoneyInput.jsx'

function Meter({ spent, limit, elapsed }) {
  return (
    <span className={`meter ${budgetStatus(spent, limit)}`} aria-hidden="true">
      <span className="meter-fill" style={{ width: `${limit ? Math.min((spent / limit) * 100, 100) : 0}%` }} />
      {elapsed !== null && <span className="meter-today" style={{ left: `${elapsed * 100}%` }} />}
    </span>
  )
}

function Remaining({ spent, limit }) {
  const status = budgetStatus(spent, limit)
  if (status === 'none') return <span className="remaining none">Tanpa batas</span>
  return (
    <span className={`remaining ${status}`}>
      {status !== 'ok' && <Icon name="warning" size={16} />}
      {status === 'over' ? `Lewat ${formatRupiah(spent - limit)}` : `Sisa ${formatRupiah(limit - spent)}`}
    </span>
  )
}

/** Batas pengeluaran per kategori. Batasnya langsung diketik di tabel dan berlaku tiap bulan. */
export default function Budget({ transactions, limits, month, progress, onLimit }) {
  const spentBy = new Map(expenseByCategory(inMonth(transactions, month)).map((c) => [c.id, c.total]))
  const limit = totalLimit(limits)
  // yang dihitung hanya kategori yang punya batas
  const spent = CATEGORIES.expense.reduce((sum, c) => (limits[c.id] ? sum + (spentBy.get(c.id) ?? 0) : sum), 0)
  const elapsed = progress.isCurrent ? progress.elapsed / progress.days : null

  return (
    <section className="budget" aria-label="Anggaran per kategori">
      <div className="budget-total">
        {limit ? (
          <>
            <p>
              <b>
                <Amount value={spent} format={formatRupiah} />
              </b>{' '}
              terpakai dari {formatRupiah(limit)}
            </p>
            <Remaining spent={spent} limit={limit} />
            <Meter spent={spent} limit={limit} elapsed={elapsed} />
            {elapsed !== null && (
              <p className="budget-note">
                Garis tegak menandai hari ini. Kalau isian sudah melewatinya, belanjamu lebih cepat dari berjalannya
                bulan.
              </p>
            )}
          </>
        ) : (
          <p>Isi batas di bawah untuk mulai memakai anggaran.</p>
        )}
      </div>

      <ul className="budget-list">
        {CATEGORIES.expense.map((c, i) => {
          const used = spentBy.get(c.id) ?? 0
          return (
            <li key={c.id} style={{ '--i': i }}>
              <span className="budget-name">{c.label}</span>
              <span className="budget-used">{formatRupiah(used)} terpakai</span>
              <label className="budget-limit">
                <span>
                  <i>Batas </i>Rp
                </span>
                <MoneyInput
                  value={limits[c.id] ?? 0}
                  onChange={(v) => onLimit(c.id, v)}
                  aria-label={`Batas ${c.label} per bulan, dalam rupiah`}
                />
              </label>
              <Remaining spent={used} limit={limits[c.id]} />
              <Meter spent={used} limit={limits[c.id]} elapsed={limits[c.id] ? elapsed : null} />
            </li>
          )
        })}
      </ul>
      <p className="budget-note">Batas yang sama dipakai setiap bulan, dan tersimpan begitu kamu mengetik.</p>
    </section>
  )
}
