import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { GamePriceHistoryPoint } from '../types/steam'
import { formatDateLabel } from '../utils/format'

interface PriceHistoryChartProps {
  data: GamePriceHistoryPoint[]
}

export function PriceHistoryChart({ data }: PriceHistoryChartProps) {
  const minPoint = data.reduce((min, cur) => (cur.price < min.price ? cur : min), data[0])
  const max = Math.max(...data.map((d) => d.price))
  const min = Math.min(...data.map((d) => d.price))
  const avg = data.reduce((sum, d) => sum + d.price, 0) / data.length

  return (
    <section className="miku-panel">
      <h3 className="mb-2 text-2xl font-bold text-miku-ink">价格走势示意图</h3>
      <p className="mb-4 text-sm text-slate-600">
        Steam 没有公开的历史价格接口，这里展示的是根据当前价格生成的走势示意，不代表官方历史记录。
      </p>
      <div className="h-72 w-full rounded-2xl bg-miku-sky/70 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDateLabel}
              tick={{ fontSize: 13, fill: '#1A1A2E', fontWeight: 600 }}
            />
            <YAxis tick={{ fontSize: 13, fill: '#1A1A2E', fontWeight: 600 }} />
            <Tooltip
              labelFormatter={(label) => `日期：${formatDateLabel(String(label))}`}
              formatter={(value) => [`¥${value}`, '价格']}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#00BFA5"
              strokeWidth={4}
              dot={{ fill: '#FF4081', r: 5 }}
              activeDot={{ r: 8, fill: '#FF4081' }}
            />
            <ReferenceDot x={minPoint.date} y={minPoint.price} r={8} fill="#00BFA5" stroke="#1A1A2E" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 text-sm font-semibold text-miku-ink sm:grid-cols-3">
        <p>历史最低：¥{min.toFixed(2)}</p>
        <p>历史最高：¥{max.toFixed(2)}</p>
        <p>平均价格：¥{avg.toFixed(2)}</p>
      </div>
    </section>
  )
}
