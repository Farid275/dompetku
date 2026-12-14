import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { getCategory } from '../data/categories.js'
import { formatRupiah } from '../utils/format.js'

export default function CategoryChart({ transactions, periodLabel }) {
  const totals = new Map()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount)
  }
  const total = [...totals.values()].reduce((a, b) => a + b, 0)
  const data = [...totals.entries()]
    .map(([id, value]) => ({ ...getCategory(id), value }))
    .sort((a, b) => b.value - a.value)

  return (
    <section className="panel">
      <h2>
        Pengeluaran per kategori <span className="muted">· {periodLabel}</span>
      </h2>
      {data.length === 0 ? (
        <p className="empty">Belum ada pengeluaran di periode ini.</p>
      ) : (
        <div className="donut-wrap">
          <div className="donut">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="62%"
                  outerRadius="100%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {data.map((d) => (
                    <Cell key={d.id} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatRupiah(v)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <span className="muted">Total</span>
              <strong>{formatRupiah(total)}</strong>
            </div>
          </div>
          <ul className="legend">
            {data.map((d) => (
              <li key={d.id}>
                <span className="dot" style={{ background: d.color }} aria-hidden="true" />
                <span className="legend-label">{d.label}</span>
                <span className="muted">{((d.value / total) * 100).toFixed(0)}%</span>
                <span className="legend-value">{formatRupiah(d.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
