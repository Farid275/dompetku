import { useEffect, useState } from 'react'

const asIs = (stored) => stored

/**
 * useState yang otomatis tersimpan di localStorage dan ikut berubah kalau tab lain mengubahnya.
 * `clean` merapikan data yang dibaca; lempar error di sana untuk kembali ke nilai awal.
 */
export function useLocalStorage(key, initialValue, clean = asIs) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      if (stored !== null) return clean(JSON.parse(stored))
    } catch {
      // data rusak atau localStorage tidak tersedia: pakai nilai awal
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // penyimpanan penuh atau diblokir: aplikasi tetap jalan tanpa menyimpan
    }
  }, [key, value])

  // tanpa ini, dua tab yang terbuka bersamaan saling menimpa catatan
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== key || e.newValue === null) return
      try {
        setValue(clean(JSON.parse(e.newValue)))
      } catch {
        // abaikan isi yang tidak terbaca
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, clean])

  return [value, setValue]
}
