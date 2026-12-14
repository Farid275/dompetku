import { useEffect, useMemo, useState } from 'react'
import CategoryChart from './components/CategoryChart.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import TransactionForm from './components/TransactionForm.jsx'
import TransactionList from './components/TransactionList.jsx'
import TrendChart from './components/TrendChart.jsx'
import { createSampleTransactions } from './data/sample.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { formatMonth, monthKeyOf, toISODate } from './utils/format.js'

function sumBy(transactions, type) {
  return transactions.reduce((total, t) => (t.type === type ? total + t.amount : total), 0)
}

function previousMonthKey(key) {
  const [y, m] = key.split('-').map(Number)
  return monthKeyOf(toISODate(new Date(y, m - 2, 1)))
}

function newId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function App() {
  const [transactions, setTransactions] = useLocalStorage('dompetku:transactions', createSampleTransactions)
  const [theme, setTheme] = useLocalStorage(
    'dompetku:theme',
    () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  const [period, setPeriod] = useState(() => monthKeyOf(toISODate()))
  const [editing, setEditing] = useState(null)
  const [lastDeleted, setLastDeleted] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // pesan "dihapus" hilang sendiri setelah beberapa detik
  useEffect(() => {
    if (!lastDeleted) return
    const timer = setTimeout(() => setLastDeleted(null), 6000)
    return () => clearTimeout(timer)
  }, [lastDeleted])

  const monthOptions = useMemo(() => {
    const keys = new Set(transactions.map((t) => monthKeyOf(t.date)))
    keys.add(monthKeyOf(toISODate()))
    return [...keys].sort().reverse()
  }, [transactions])

  const inPeriod = useMemo(
    () => (period === 'all' ? transactions : transactions.filter((t) => monthKeyOf(t.date) === period)),
    [transactions, period],
  )

  const previous = useMemo(() => {
    if (period === 'all') return null
    const prevKey = previousMonthKey(period)
    const prev = transactions.filter((t) => monthKeyOf(t.date) === prevKey)
    return prev.length ? { income: sumBy(prev, 'income'), expense: sumBy(prev, 'expense') } : null
  }, [transactions, period])

  const periodLabel = period === 'all' ? 'Semua waktu' : formatMonth(period)

  function sortByDate(list) {
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  }

  function handleSubmit(data) {
    if (editing) {
      setTransactions((list) => sortByDate(list.map((t) => (t.id === editing.id ? { ...data, id: editing.id } : t))))
      setEditing(null)
    } else {
      setTransactions((list) => sortByDate([{ ...data, id: newId() }, ...list]))
    }
  }

  function handleDelete(tx) {
    setTransactions((list) => list.filter((t) => t.id !== tx.id))
    if (editing?.id === tx.id) setEditing(null)
    setLastDeleted(tx)
  }

  function handleUndo() {
    if (!lastDeleted) return
    setTransactions((list) => sortByDate([lastDeleted, ...list]))
    setLastDeleted(null)
  }

  function handleReset() {
    const ok = window.confirm('Kembalikan ke data contoh? Semua transaksi yang kamu tambahkan akan hilang.')
    if (!ok) return
    setTransactions(createSampleTransactions())
    setEditing(null)
    setPeriod(monthKeyOf(toISODate()))
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <div>
            <h1>Dompetku</h1>
            <p className="muted">Dashboard keuangan pribadi</p>
          </div>
        </div>
        <div className="topbar-actions">
          <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Pilih periode">
            {monthOptions.map((key) => (
              <option key={key} value={key}>
                {formatMonth(key)}
              </option>
            ))}
            <option value="all">Semua waktu</option>
          </select>
          <button
            className="btn ghost"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
          >
            {theme === 'dark' ? '☀︎' : '☾'}
          </button>
        </div>
      </header>

      <SummaryCards
        balance={sumBy(transactions, 'income') - sumBy(transactions, 'expense')}
        income={sumBy(inPeriod, 'income')}
        expense={sumBy(inPeriod, 'expense')}
        previous={previous}
        periodLabel={periodLabel}
      />

      <div className="grid">
        <div className="col-main">
          <TrendChart transactions={transactions} />
          <TransactionList
            transactions={inPeriod}
            editingId={editing?.id}
            onEdit={setEditing}
            onDelete={handleDelete}
          />
        </div>
        <aside className="col-side">
          <TransactionForm
            key={editing?.id ?? 'new'}
            initial={editing}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
          <CategoryChart transactions={inPeriod} periodLabel={periodLabel} />
          <button className="btn link" onClick={handleReset}>
            Reset ke data contoh
          </button>
        </aside>
      </div>

      {lastDeleted && (
        <div className="toast" role="status">
          Transaksi dihapus.
          <button className="btn link" onClick={handleUndo}>
            Batalkan
          </button>
        </div>
      )}
    </div>
  )
}
