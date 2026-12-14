import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatMonth, formatRupiah, monthKeyOf, toISODate } from '../utils/format.js'

const MONTHS = 6

function lastMonthKeys(count) {
  const now = new Date()
  return Array.from({ length: count }, (_, i) =>
    monthKeyOf(toISODate(new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1))),
  )
}

export default function TrendChart({ transactions }) {
  const data = lastMonthKeys(MONTHS).map((key) => ({ key, label: formatMonth(key), income: 0, expense: 0 }))
  const byKey = new Map(data.map((d) => [d.key, d]))
  for (const t of transactions) {
    const row = byKey.get(monthKeyOf(t.date))
    if (row) row[t.type] += t.amount
  }

  return (
    <section className="panel">
      <h2>
        Tren {MONTHS} bulan terakhir
      </h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis
            tickFormatter={formatCompact}
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
          />
          <Tooltip
            formatter={(v) => formatRupiah(v)}
            cursor={{ fill: 'var(--hover)' }}
            contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="income" name="Pemasukan" fill="var(--income)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
          <Bar dataKey="expense" name="Pengeluaran" fill="var(--expense)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
