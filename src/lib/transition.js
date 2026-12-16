import { flushSync } from 'react-dom'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let latest = null

/**
 * Jalankan perubahan state sebagai satu gerakan halus (View Transitions API).
 * `kind` dibaca CSS lewat data-move: 'page-next' | 'page-prev' | 'month-next' | 'month-prev' | 'data' | 'theme'.
 * Browser yang belum mendukung langsung menampilkan hasilnya.
 */
export function transition(kind, update) {
  if (!document.startViewTransition || document.hidden || prefersReducedMotion()) {
    update()
    return
  }
  const root = document.documentElement
  root.dataset.move = kind
  const current = document.startViewTransition(() => flushSync(update))
  latest = current
  // gerakan yang disela gerakan berikutnya menolak `ready`; perubahannya sendiri tetap jalan
  current.ready.catch(() => {})
  current.finished.finally(() => {
    if (latest === current) delete root.dataset.move
  })
}
