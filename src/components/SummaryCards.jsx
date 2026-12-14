import { formatRupiah } from '../utils/format.js'

function Change({ current, previous, invert = false }) {
  if (previous === null || previous === 0) return <span className="change muted">—</span>
  const pct = ((current - previous) / previous) * 100
  const good = invert ? pct <= 0 : pct >= 0
  const arrow = pct >= 0 ? '▲' : '▼'
  return (
    <span className={`change ${good ? 'good' : 'bad'}`}>
      {arrow} {Math.abs(pct).toFixed(1)}% <span className="muted">vs bulan lalu</span>
    </span>
  )
}

export default function SummaryCards({ balance, income, expense, previous, periodLabel }) {
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0

  return (
    <section className="cards" aria-label="Ringkasan">
      <article className="card card-balance">
        <h2>Saldo total</h2>
        <p className="amount">{formatRupiah(balance)}</p>
        <span className="change muted">Semua transaksi</span>
      </article>
      <article className="card">
        <h2>Pemasukan · {periodLabel}</h2>
        <p className="amount income">{formatRupiah(income)}</p>
        <Change current={income} previous={previous?.income ?? null} />
      </article>
      <article className="card">
        <h2>Pengeluaran · {periodLabel}</h2>
        <p className="amount expense">{formatRupiah(expense)}</p>
        <Change current={expense} previous={previous?.expense ?? null} invert />
      </article>
      <article className="card">
        <h2>Rasio tabungan</h2>
        <p className="amount">{savingsRate.toFixed(1)}%</p>
        <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(savingsRate)}>
          <div className="meter-fill" style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }} />
        </div>
      </article>
    </section>
  )
}
