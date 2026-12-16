import { useEffect, useRef, useState } from 'react'
import { transition } from '../lib/transition.js'

const ROUTES = ['ringkasan', 'transaksi', 'anggaran']

function read() {
  const name = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(name) ? name : 'ringkasan'
}

/** Halaman aktif dari alamat (#/transaksi), jadi tombol kembali dan muat ulang tetap benar. */
export function useRoute() {
  const [route, setRoute] = useState(read)
  const shown = useRef(route)

  useEffect(() => {
    const onChange = () => {
      const next = read()
      if (next === shown.current) return
      const forward = ROUTES.indexOf(next) > ROUTES.indexOf(shown.current)
      shown.current = next
      transition(forward ? 'page-next' : 'page-prev', () => {
        setRoute(next)
        window.scrollTo(0, 0)
      })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
