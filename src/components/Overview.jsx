import { lazy, Suspense } from 'react'
import { getCategory } from '../data/categories.js'
import { budgetStatus, expenseByCategory, inMonth, sumBy, totalLimit } from '../lib/finance.js'
import { formatDay, formatMonth, formatNumber, formatRupiah } from '../lib/format.js'
import { useInView } from '../hooks/useInView.js'
import Amount from './Amount.jsx'
import ChartBoundary from './ChartBoundary.jsx'
import Icon from './Icon.jsx'
import MonthBars from './MonthBars.jsx'
import TransactionRow from './TransactionRow.jsx'

// pustaka grafiknya besar, jadi dimuat setelah angka utama tampil
const PaceChart = lazy(() => import('./PaceChart.jsx'))

/** Kalimat di bawah angka utama: apa arti angka itu untuk sisa bulan. */
function advice({ income, expense, left, month, progress, limit }) {
  const monthName = formatMonth(month, { month: 'long' })
  if (!income && !expense) return 'Belum ada catatan di bulan ini.'
  if (left < 0) return 'Pengeluaranmu sudah melewati pemasukan.'
  if (!progress.isCurrent) {
    return income ? `${Math.round((left / income) * 100)}% dari pemasukan ${monthName} berhasil disimpan.` : ''
  }
  const room = limit ? Math.min(limit - expense, left) : left
  const until = progress.left === 1 ? 'untuk hari ini' : `per hari sampai ${progress.days}\u00a0${monthName}`
  if (room <= 0) return `Anggaran ${monthName} sudah habis terpakai.`
  const perDay = Math.floor(room / progress.left / 1000) * 1000
  return `${limit ? 'Sesuai anggaran, aman' : 'Aman'} dibelanjakan ${formatRupiah(perDay)} ${until}.`
}

export default function Overview({
  transactions,
  limits,
  month,
  thisMonth,
  progress,
  newId,
  onMonth,
  onOpen,
  onCategory,
}) {
  const [whereRef, whereSeen] = useInView()
  const list = inMonth(transactions, month)
  const income = sumBy(list, 'income')
  const expense = sumBy(list, 'expense')
  const left = income - expense
  const limit = totalLimit(limits)
  const categories = expenseByCategory(list)
  const balance = sumBy(transactions, 'income') - sumBy(transactions, 'expense')

  return (
    <>
      <section className="hero">
        <div className="hero-sum">
          <p className="hero-label">
            {left < 0 ? 'Kurang' : 'Sisa'}{' '}
            {progress.isCurrent ? 'bulan ini' : `bulan ${formatMonth(month, { month: 'long' })}`}
          </p>
          <p className="hero-number" style={{ '--chars': formatNumber(Math.abs(left)).length + (left < 0 ? 2.6 : 2) }}>
            <small>{left < 0 ? '−Rp' : 'Rp'}</small>
            <Amount value={Math.abs(left)} format={formatNumber} />
          </p>
          <p className="hero-advice">{advice({ income, expense, left, month, progress, limit })}</p>
          <dl className="flow">
            <div>
              <dt>
                <Icon name="up" size={16} /> Masuk
              </dt>
              <dd className="income">
                +<Amount value={income} format={formatRupiah} />
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="down" size={16} /> Keluar
              </dt>
              <dd className="expense">
                −<Amount value={expense} format={formatRupiah} />
              </dd>
            </div>
            <div>
              <dt>Saldo semua bulan</dt>
              <dd>
                <Amount value={balance} format={formatRupiah} />
              </dd>
            </div>
          </dl>
        </div>
        <ChartBoundary>
          <Suspense fallback={<div className="pace-wait" />}>
            <PaceChart transactions={transactions} month={month} progress={progress} limit={limit} />
          </Suspense>
        </ChartBoundary>
      </section>

      <div className="pair">
        <section ref={whereRef} data-seen={whereSeen || undefined} aria-labelledby="where-title">
          <h2 id="where-title">Ke mana uangnya pergi</h2>
          {categories.length ? (
            <ul className="where">
              {categories.map((c, i) => (
                <li key={c.id} data-moves style={{ '--i': i, '--move': `cat-${c.id}` }}>
                  <button type="button" onClick={() => onCategory(c.id)}>
                    <span className="where-name">
                      {getCategory(c.id).label}
                      {budgetStatus(c.total, limits[c.id]) === 'over' && (
                        <span className="flag">
                          <Icon name="warning" size={15} /> lewat anggaran
                        </span>
                      )}
                    </span>
                    <span className="where-sum">{formatRupiah(c.total)}</span>
                    <span className="where-share">{Math.round((c.total / expense) * 100)}%</span>
                    <span className="track" aria-hidden="true">
                      <span style={{ width: `${(c.total / categories[0].total) * 100}%` }} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Pengeluaran yang kamu catat akan dikelompokkan di sini.</p>
          )}
        </section>

        <section aria-labelledby="recent-title">
          <div className="section-head">
            <h2 id="recent-title">Transaksi terakhir</h2>
            {list.length > 0 && (
              <a className="link" href="#/transaksi">
                Semua transaksi
              </a>
            )}
          </div>
          {list.length ? (
            <ul className="rows">
              {list.slice(0, 7).map((t) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  detail={formatDay(t.date)}
                  isNew={t.id === newId}
                  onOpen={onOpen}
                />
              ))}
            </ul>
          ) : (
            <p className="empty">Belum ada transaksi. Coba tulis “kopi 18rb” di kotak catat cepat.</p>
          )}
        </section>
      </div>

      <MonthBars transactions={transactions} month={month} thisMonth={thisMonth} onSelect={onMonth} />
    </>
  )
}
