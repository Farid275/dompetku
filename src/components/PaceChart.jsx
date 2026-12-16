import { useState } from 'react'
import {
  Area,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cumulativeExpense, niceTicks } from '../lib/finance.js'
import { formatCompact, formatMonth, formatRupiah, shiftMonth } from '../lib/format.js'

const short = (key) => formatMonth(key, { month: 'long' })

/** Kalimat temuan: lebih hemat atau lebih boros dari bulan lalu, pada tanggal yang sama. */
function finding(now, before, prevName) {
  if (!now) return 'Belum ada pengeluaran bulan ini'
  if (!before) return 'Laju pengeluaran bulan ini'
  const gap = now - before
  if (Math.abs(gap) < before * 0.02) return `Belanjamu setara dengan ${prevName}`
  return `${formatRupiah(Math.abs(gap))} lebih ${gap < 0 ? 'hemat' : 'boros'} dari ${prevName}`
}

/** Pengeluaran yang menumpuk hari demi hari, dibandingkan dengan bulan sebelumnya. */
export default function PaceChart({ transactions, month, progress, limit }) {
  const [hover, setHover] = useState(null)
  const prevMonth = shiftMonth(month, -1)
  const current = cumulativeExpense(transactions, month)
  const previous = cumulativeExpense(transactions, prevMonth)
  const hasPrevious = previous.at(-1) > 0

  const data = Array.from({ length: Math.max(current.length, previous.length) }, (_, i) => ({
    day: i + 1,
    now: i < progress.elapsed ? current[i] : null,
    before: hasPrevious && i < previous.length ? previous[i] : null,
  }))

  const day = Math.min(hover ?? progress.elapsed, data.length)
  const shown = data[day - 1]
  const today = data[progress.elapsed - 1]
  const beforeToday = previous[Math.min(progress.elapsed, previous.length) - 1]
  const peak = Math.max(current[progress.elapsed - 1], previous.at(-1))
  // garis batas hanya ikut kalau masih sebanding dengan datanya
  const showLimit = limit > 0 && limit <= peak * 1.8
  const ticks = niceTicks(Math.max(peak, showLimit ? limit : 0))

  return (
    <figure className="pace">
      <figcaption>
        <h2>{finding(today.now, hasPrevious ? beforeToday : 0, short(prevMonth))}</h2>
        <p className="pace-read">
          <span>{hover ? `Sampai tanggal ${day}` : progress.isCurrent ? 'Sampai hari ini' : 'Sampai akhir bulan'}</span>
          {shown.now !== null && (
            <span className="key now">
              {short(month)} <b>{formatRupiah(shown.now)}</b>
            </span>
          )}
          {shown.before !== null && (
            <span className="key before">
              {short(prevMonth)} <b>{formatRupiah(shown.before)}</b>
            </span>
          )}
        </p>
      </figcaption>
      <div className="pace-plot" key={month}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 8, bottom: 0, left: 0 }}
            onMouseMove={(s) => s?.activeLabel && setHover(Number(s.activeLabel))}
            onMouseLeave={() => setHover(null)}
            onTouchMove={(s) => s?.activeLabel && setHover(Number(s.activeLabel))}
            onTouchEnd={() => setHover(null)}
          >
            <XAxis
              dataKey="day"
              type="number"
              domain={[1, data.length]}
              ticks={[1, 8, 15, 22, data.length]}
              tickLine={false}
              axisLine={{ stroke: 'var(--line)' }}
              tick={{ fill: 'var(--soft)', fontSize: 13 }}
            />
            <YAxis
              domain={[0, ticks.at(-1) || 1]}
              ticks={ticks}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              width={54}
              tick={{ fill: 'var(--soft)', fontSize: 13 }}
            />
            {showLimit && (
              <ReferenceLine
                y={limit}
                stroke="var(--warn)"
                strokeDasharray="4 4"
                label={{ value: 'Batas anggaran', position: 'insideTopLeft', fill: 'var(--warn-text)', fontSize: 13 }}
              />
            )}
            <Tooltip
              content={() => null}
              cursor={{ stroke: 'var(--soft)', strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="stepAfter"
              dataKey="before"
              stroke="var(--faint)"
              strokeWidth={1.75}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Area
              type="stepAfter"
              dataKey="now"
              stroke="var(--brand)"
              strokeWidth={2.75}
              fill="var(--tint)"
              fillOpacity={0.75}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            {progress.isCurrent && (
              <ReferenceDot
                x={progress.elapsed}
                y={today.now}
                r={5}
                fill="var(--accent)"
                stroke="var(--bg)"
                strokeWidth={2}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
