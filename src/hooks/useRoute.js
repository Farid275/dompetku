import { useEffect, useState } from 'react'

const ROUTES = ['ringkasan', 'transaksi', 'anggaran']

function read() {
  const name = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(name) ? name : 'ringkasan'
}

/** Halaman aktif dari alamat (#/transaksi), jadi tombol kembali dan muat ulang tetap benar. */
export function useRoute() {
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
