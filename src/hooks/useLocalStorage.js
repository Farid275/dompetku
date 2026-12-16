import { useEffect, useState } from 'react'

/** useState yang otomatis tersimpan di localStorage. `migrate` merapikan data lama saat dibaca. */
export function useLocalStorage(key, initialValue, migrate = (stored) => stored) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      if (stored !== null) return migrate(JSON.parse(stored))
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

  return [value, setValue]
}
