import { useLayoutEffect, useRef } from 'react'
import { formatNumber } from '../lib/format.js'

const MAX_DIGITS = 12

/** Kotak nominal yang memberi titik ribuan sambil diketik. `value` angka, 0 berarti kosong. */
export default function MoneyInput({ value, onChange, ...props }) {
  const ref = useRef(null)
  const digitsAfterCaret = useRef(null)
  const text = value ? formatNumber(value) : ''

  // titik ribuan menggeser teks; kembalikan kursor ke antara angka yang sama
  useLayoutEffect(() => {
    const input = ref.current
    if (digitsAfterCaret.current === null || document.activeElement !== input) return
    let position = input.value.length
    let left = digitsAfterCaret.current
    while (position > 0 && left > 0) {
      position--
      if (/\d/.test(input.value[position])) left--
    }
    input.setSelectionRange(position, position)
    digitsAfterCaret.current = null
  }, [text])

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      value={text}
      onChange={(e) => {
        const { value: raw, selectionStart } = e.target
        digitsAfterCaret.current = raw.slice(selectionStart).replace(/\D/g, '').length
        onChange(Number(raw.replace(/\D/g, '').slice(0, MAX_DIGITS)))
      }}
      {...props}
    />
  )
}
