import { useInView } from '../hooks/useInView.js'
import { inMonth, sumBy } from '../lib/finance.js'
import { formatCompact, formatMonth, formatRupiah, shiftMonth } from '../lib/format.js'

const COUNT = 6

/** Enam bulan terakhir: masuk ke atas garis, keluar ke bawah. Klik untuk membuka bulannya. */
export default function MonthBars({ transactions, month, thisMonth, onSelect }) {
  const [ref, seen] = useInView()
  const rows = Array.from({ length: COUNT }, (_, i) => {
    const key = shiftMonth(thisMonth, i - COUNT + 1)
    const list = inMonth(transactions, key)
    return { key, income: sumBy(list, 'income'), expense: sumBy(list, 'expense') }
  })
  const top = Math.max(1, ...rows.map((r) => r.income))
  const bottom = Math.max(1, ...rows.map((r) => r.expense))
  const total = top + bottom
  // bulan yang masih berjalan tidak ikut rata-rata
  const finished = rows.slice(0, -1).filter((r) => r.income || r.expense)
  const average = finished.reduce((a, r) => a + r.income - r.expense, 0) / finished.length

  return (
    <section ref={ref} className="months" data-seen={seen || undefined} aria-labelledby="months-title">
      <h2 id="months-title">
        {!finished.length
          ? 'Enam bulan terakhir'
          : average >= 0
            ? `Rata-rata tersisa ${formatRupiah(Math.round(average / 1000) * 1000)} tiap bulan`
            : `Rata-rata kurang ${formatRupiah(Math.round(-average / 1000) * 1000)} tiap bulan`}
      </h2>
      <ul style={{ '--split': `${(top / total) * 100}%` }}>
        {rows.map((r, i) => {
          const net = r.income - r.expense
          return (
            <li key={r.key} style={{ '--i': i }}>
              <button
                type="button"
                onClick={() => onSelect(r.key)}
                aria-current={r.key === month ? 'true' : undefined}
              >
                <span className="bars">
                  <span className="bar in" style={{ height: `${(r.income / total) * 100}%` }} />
                  <span className="bar out" style={{ height: `${(r.expense / total) * 100}%` }} />
                </span>
                <span className="bar-month">{formatMonth(r.key, { month: 'short' })}</span>
                <span className="bar-net">
                  {net > 0 ? '+' : net < 0 ? '−' : ''}
                  {formatCompact(Math.abs(net))}
                </span>
                <span className="sr-only">
                  {`, ${formatMonth(r.key)}: masuk ${formatRupiah(r.income)}, keluar ${formatRupiah(r.expense)}`}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
