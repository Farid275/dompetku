import { useEffect, useMemo, useRef, useState } from 'react'
import Budget from './components/Budget.jsx'
import EntryDialog from './components/EntryDialog.jsx'
import Header from './components/Header.jsx'
import Ledger, { NO_FILTER } from './components/Ledger.jsx'
import MonthTitle from './components/MonthTitle.jsx'
import Overview from './components/Overview.jsx'
import QuickEntry from './components/QuickEntry.jsx'
import SettingsDialog from './components/SettingsDialog.jsx'
import { CATEGORIES } from './data/categories.js'
import { createSampleTransactions, isSample, SAMPLE_LIMITS } from './data/sample.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useRoute } from './hooks/useRoute.js'
import { useTheme } from './hooks/useTheme.js'
import { downloadCSV, fromCSV, withoutDuplicates } from './lib/csv.js'
import { monthProgress, sortByDate } from './lib/finance.js'
import { formatSigned, monthKeyOf, toISODate } from './lib/format.js'
import { prefersReducedMotion, transition } from './lib/transition.js'

const TOAST_MS = 7000
const LEAVE_MS = 180 // sama dengan lama animasi menutup di index.css

function newId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function isTransaction(t) {
  return (
    typeof t?.id === 'string' &&
    t.type in CATEGORIES &&
    typeof t.category === 'string' &&
    Number.isFinite(t.amount) &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    typeof t.note === 'string'
  )
}

/** Buang baris yang rusak, dan perbarui data contoh dari versi pertama ('sample-') yang belum tersentuh. */
function cleanTransactions(stored) {
  if (!Array.isArray(stored)) throw new Error('bukan daftar transaksi')
  const list = stored.filter(isTransaction)
  const isOldSample = list.length > 0 && list.every((t) => t.id.startsWith('sample-'))
  return isOldSample ? createSampleTransactions() : list
}

function cleanBudget(stored) {
  if (typeof stored?.limits !== 'object' || stored.limits === null) throw new Error('bukan anggaran')
  const limits = Object.entries(stored.limits).filter(([, limit]) => Number.isFinite(limit))
  return { sample: Boolean(stored.sample), limits: Object.fromEntries(limits) }
}

export default function App() {
  const route = useRoute()
  const [transactions, setTransactions] = useLocalStorage(
    'dompetku:transactions',
    createSampleTransactions,
    cleanTransactions,
  )
  const [budget, setBudget] = useLocalStorage(
    'dompetku:budget',
    () => ({ sample: true, limits: SAMPLE_LIMITS }),
    cleanBudget,
  )
  const { theme, isDark, setTheme } = useTheme()
  const [month, setMonth] = useState(() => monthKeyOf(toISODate()))
  const [filter, setFilter] = useState(NO_FILTER)
  const [dialog, setDialog] = useState(null) // null | { name: 'entry' | 'settings', initial, closing }
  const isClosing = useRef(false)
  const [toast, setToast] = useState(null) // { message, undo }
  const [newEntryId, setNewEntryId] = useState(null)

  const today = toISODate()
  const thisMonth = monthKeyOf(today)
  const progress = useMemo(() => monthProgress(month, today), [month, today])
  const hasSample = useMemo(() => transactions.some(isSample), [transactions])

  useEffect(() => {
    if (!toast) return
    const timer = toast.leaving
      ? setTimeout(() => setToast(null), LEAVE_MS)
      : setTimeout(() => setToast({ ...toast, leaving: true }), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  // tombol N membuka form, kecuali sedang mengetik
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.('input, select, textarea, dialog')) return
      e.preventDefault()
      setDialog((d) => d ?? { name: 'entry' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /** Tutup dialog dengan animasinya dulu, baru jalankan `then`. Klik ganda diabaikan. */
  function closeDialog(then) {
    if (isClosing.current) return
    const finish = () => {
      isClosing.current = false
      if (!then) return setDialog(null)
      transition('data', () => {
        setDialog(null)
        then()
      })
    }
    if (!dialog) return then && transition('data', then)
    isClosing.current = true
    if (prefersReducedMotion()) return finish()
    setDialog({ ...dialog, closing: true })
    setTimeout(finish, LEAVE_MS)
  }

  /** Tema baru menyebar sebagai lingkaran dari tombol yang ditekan. */
  function changeTheme(next, button) {
    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const { style } = document.documentElement
    style.setProperty('--from-x', `${x}px`)
    style.setProperty('--from-y', `${y}px`)
    style.setProperty('--reach', `${reach}px`)
    transition('theme', () => setTheme(next))
  }

  function goToMonth(next) {
    if (next === month) return
    transition(next > month ? 'month-next' : 'month-prev', () => setMonth(next))
  }

  /** Ganti seluruh data sambil menyiapkan tombol "Batalkan". `also` ikut dijalankan bersamaan. */
  function commit(next, message, { nextBudget = budget, also } = {}) {
    const before = { transactions, budget }
    const undo = () =>
      transition('data', () => {
        setTransactions(before.transactions)
        if (nextBudget !== before.budget) setBudget(before.budget)
        setToast(null)
      })
    closeDialog(() => {
      setTransactions(sortByDate(next))
      if (nextBudget !== budget) setBudget(nextBudget)
      setToast({ id: newId(), message, undo })
      also?.()
    })
  }

  function addEntry(data) {
    const entry = { ...data, id: newId() }
    commit(
      [entry, ...transactions],
      `${entry.note || 'Transaksi'} ${formatSigned(entry.type, entry.amount)} tersimpan.`,
      {
        also() {
          setNewEntryId(entry.id)
          setMonth(monthKeyOf(entry.date))
        },
      },
    )
  }

  function saveEntry(data) {
    if (!data.id) return addEntry(data)
    // contoh yang diubah pengguna menjadi miliknya, jadi tidak ikut terhapus bersama data contoh
    const id = isSample(data) ? newId() : data.id
    commit(
      transactions.map((t) => (t.id === data.id ? { ...data, id } : t)),
      'Perubahan tersimpan.',
      { also: () => setNewEntryId(id) },
    )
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
      { nextBudget: budget.sample ? { sample: false, limits: {} } : budget },
    )
  }

  function importCSV(text) {
    const { rows, skipped } = fromCSV(text)
    const fresh = withoutDuplicates(rows, transactions)
    const notes = [`${fresh.length} transaksi diimpor.`]
    if (rows.length > fresh.length) notes.push(`${rows.length - fresh.length} sudah ada.`)
    if (skipped) notes.push(`${skipped} baris tidak terbaca.`)
    commit([...fresh.map((t) => ({ ...t, id: newId() })), ...transactions], notes.join(' '), {
      also: () =>
        fresh.length &&
        setMonth(
          fresh
            .map((t) => monthKeyOf(t.date))
            .sort()
            .at(-1),
        ),
    })
  }

  function setLimit(category, value) {
    setToast(null)
    setBudget((b) => ({ sample: false, limits: { ...b.limits, [category]: value } }))
  }

  const openEntry = (initial) => setDialog({ name: 'entry', initial })

  return (
    <>
      <Header
        route={route}
        isDark={isDark}
        onTheme={(e) => changeTheme(isDark ? 'light' : 'dark', e.currentTarget)}
        onAdd={() => openEntry()}
        onSettings={() => setDialog({ name: 'settings' })}
      />

      <main className="wrap">
        <div className="page-head">
          <MonthTitle month={month} thisMonth={thisMonth} onChange={goToMonth} />
          {route !== 'anggaran' && <QuickEntry onSubmit={addEntry} onOpenForm={openEntry} />}
        </div>

        <div className="view">
          {route === 'ringkasan' && (
            <Overview
              transactions={transactions}
              limits={budget.limits}
              month={month}
              thisMonth={thisMonth}
              progress={progress}
              newId={newEntryId}
              onMonth={(key) => {
                goToMonth(key)
                window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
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
            <Budget
              transactions={transactions}
              limits={budget.limits}
              month={month}
              progress={progress}
              onLimit={setLimit}
            />
          )}
        </div>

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
          closing={dialog.closing}
          onSubmit={saveEntry}
          onDelete={removeEntry}
          onClose={() => closeDialog()}
        />
      )}
      {dialog?.name === 'settings' && (
        <SettingsDialog
          theme={theme}
          closing={dialog.closing}
          count={transactions.length}
          onTheme={changeTheme}
          onExport={() => downloadCSV(transactions)}
          onImport={importCSV}
          onSample={() =>
            commit(createSampleTransactions(), 'Diganti dengan data contoh.', {
              nextBudget: { sample: true, limits: SAMPLE_LIMITS },
            })
          }
          onClear={() => commit([], 'Semua data dihapus.', { nextBudget: { sample: false, limits: {} } })}
          onClose={() => closeDialog()}
        />
      )}

      <div className="toast-area" role="status">
        {toast && (
          <div className="toast" key={toast.id} data-closing={toast.leaving || undefined}>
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
