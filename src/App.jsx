import { useEffect, useMemo, useState } from 'react'
import Budget from './components/Budget.jsx'
import EntryDialog from './components/EntryDialog.jsx'
import Header from './components/Header.jsx'
import Ledger, { NO_FILTER } from './components/Ledger.jsx'
import MonthTitle from './components/MonthTitle.jsx'
import Overview from './components/Overview.jsx'
import QuickEntry from './components/QuickEntry.jsx'
import SettingsDialog from './components/SettingsDialog.jsx'
import { createSampleTransactions, isSample, SAMPLE_LIMITS } from './data/sample.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useRoute } from './hooks/useRoute.js'
import { downloadCSV, fromCSV, withoutDuplicates } from './lib/csv.js'
import { monthProgress, sortByDate } from './lib/finance.js'
import { formatSigned, monthKeyOf, toISODate } from './lib/format.js'

const TOAST_MS = 7000

function newId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/** Versi pertama aplikasi memakai data contoh lain ('sample-'). Kalau belum tersentuh, perbarui. */
function refreshOldSample(stored) {
  if (!Array.isArray(stored)) return createSampleTransactions()
  const untouched = stored.length > 0 && stored.every((t) => t.id.startsWith('sample-'))
  return untouched ? createSampleTransactions() : stored
}

export default function App() {
  const route = useRoute()
  const [transactions, setTransactions] = useLocalStorage('dompetku:transactions', createSampleTransactions, refreshOldSample)
  const [budget, setBudget] = useLocalStorage('dompetku:budget', () => ({ sample: true, limits: SAMPLE_LIMITS }))
  const [theme, setTheme] = useLocalStorage('dompetku:tampilan', 'light')
  const [month, setMonth] = useState(() => monthKeyOf(toISODate()))
  const [filter, setFilter] = useState(NO_FILTER)
  const [dialog, setDialog] = useState(null) // null | { name: 'entry', initial } | { name: 'settings' }
  const [toast, setToast] = useState(null) // { message, undo }
  const [newEntryId, setNewEntryId] = useState(null)

  const today = toISODate()
  const thisMonth = monthKeyOf(today)
  const progress = useMemo(() => monthProgress(month, today), [month, today])
  const hasSample = useMemo(() => transactions.some(isSample), [transactions])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && media.matches)
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#0b1220' : '#f8fafc')
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  // tombol N membuka form, kecuali sedang mengetik
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.('input, select, textarea, dialog')) return
      e.preventDefault()
      setDialog({ name: 'entry' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /** Ganti seluruh data sambil menyiapkan tombol "Batalkan". */
  function commit(next, message, nextBudget = budget) {
    const before = { transactions, budget }
    setTransactions(sortByDate(next))
    if (nextBudget !== budget) setBudget(nextBudget)
    setDialog(null)
    setToast({
      message,
      undo() {
        setTransactions(before.transactions)
        if (nextBudget !== before.budget) setBudget(before.budget)
        setToast(null)
      },
    })
  }

  function addEntry(data) {
    const entry = { ...data, id: newId() }
    commit([entry, ...transactions], `${entry.note || 'Transaksi'} ${formatSigned(entry.type, entry.amount)} tersimpan.`)
    setNewEntryId(entry.id)
    setMonth(monthKeyOf(entry.date))
  }

  function saveEntry(data) {
    if (!data.id) return addEntry(data)
    // contoh yang diubah pengguna menjadi miliknya, jadi tidak ikut terhapus bersama data contoh
    const id = isSample(data) ? newId() : data.id
    commit(
      transactions.map((t) => (t.id === data.id ? { ...data, id } : t)),
      'Perubahan tersimpan.',
    )
    setNewEntryId(id)
  }

  function removeEntry(entry) {
    commit(
      transactions.filter((t) => t.id !== entry.id),
      'Transaksi dihapus.',
    )
  }

  function removeSample() {
    commit(
      transactions.filter((t) => !isSample(t)),
      'Data contoh dihapus. Sekarang giliran datamu.',
      budget.sample ? { sample: false, limits: {} } : budget,
    )
  }

  function importCSV(text) {
    const { rows, skipped } = fromCSV(text)
    const fresh = withoutDuplicates(rows, transactions)
    const notes = [`${fresh.length} transaksi diimpor.`]
    if (rows.length > fresh.length) notes.push(`${rows.length - fresh.length} sudah ada.`)
    if (skipped) notes.push(`${skipped} baris tidak terbaca.`)
    commit([...fresh.map((t) => ({ ...t, id: newId() })), ...transactions], notes.join(' '))
    if (fresh.length) setMonth(fresh.map((t) => monthKeyOf(t.date)).sort().at(-1))
  }

  function setLimit(category, value) {
    setToast(null)
    setBudget((b) => ({ sample: false, limits: { ...b.limits, [category]: value } }))
  }

  const openEntry = (initial) => setDialog({ name: 'entry', initial })

  return (
    <>
      <Header route={route} onAdd={() => openEntry()} onSettings={() => setDialog({ name: 'settings' })} />

      <main className="wrap">
        <div className="page-head">
          <MonthTitle month={month} thisMonth={thisMonth} onChange={setMonth} />
          {route !== 'anggaran' && <QuickEntry onSubmit={addEntry} onOpenForm={openEntry} />}
        </div>

        {route === 'ringkasan' && (
          <Overview
            transactions={transactions}
            limits={budget.limits}
            month={month}
            thisMonth={thisMonth}
            progress={progress}
            newId={newEntryId}
            onMonth={(key) => {
              setMonth(key)
              window.scrollTo({ top: 0 })
            }}
            onOpen={openEntry}
            onCategory={(category) => {
              setFilter({ ...NO_FILTER, category })
              window.location.hash = '#/transaksi'
            }}
          />
        )}
        {route === 'transaksi' && (
          <Ledger
            transactions={transactions}
            month={month}
            filter={filter}
            newId={newEntryId}
            onFilter={setFilter}
            onOpen={openEntry}
          />
        )}
        {route === 'anggaran' && (
          <Budget transactions={transactions} limits={budget.limits} month={month} progress={progress} onLimit={setLimit} />
        )}

        {hasSample && (
          <p className="sample-note">
            Kamu sedang melihat data contoh.{' '}
            <button type="button" className="link" onClick={removeSample}>
              Hapus dan mulai dengan datamu
            </button>
          </p>
        )}
      </main>

      {dialog?.name === 'entry' && (
        <EntryDialog
          initial={dialog.initial}
          onSubmit={saveEntry}
          onDelete={removeEntry}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.name === 'settings' && (
        <SettingsDialog
          theme={theme}
          count={transactions.length}
          onTheme={setTheme}
          onExport={() => downloadCSV(transactions)}
          onImport={importCSV}
          onSample={() =>
            commit(createSampleTransactions(), 'Diganti dengan data contoh.', { sample: true, limits: SAMPLE_LIMITS })
          }
          onClear={() => commit([], 'Semua data dihapus.', { sample: false, limits: {} })}
          onClose={() => setDialog(null)}
        />
      )}

      <div className="toast-area" role="status">
        {toast && (
          <div className="toast">
            <span>{toast.message}</span>
            <button type="button" onClick={toast.undo}>
              Batalkan
            </button>
          </div>
        )}
      </div>
    </>
  )
}
