import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/transition.js'

const DURATION = 520

/** Angka yang bergulir ke nilai barunya setiap kali berubah. Saat pertama tampil langsung benar. */
export default function Amount({ value, format }) {
  const [shown, setShown] = useState(value)
  const current = useRef(value)

  useEffect(() => {
    const from = current.current
    if (from === value) return
    const jump = () => {
      current.current = value
      setShown(value)
    }
    if (document.hidden || prefersReducedMotion()) {
      jump()
      return
    }
    let frame
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(Math.max((now - start) / DURATION, 0), 1)
      if (t === 1) return jump()
      current.current = Math.round(from + (value - from) * (1 - (1 - t) ** 4))
      setShown(current.current)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    // pengaman kalau browser menunda frame, supaya angka tidak berhenti di tengah jalan
    const guard = setTimeout(jump, DURATION + 250)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(guard)
    }
  }, [value])

  return format(shown)
}
