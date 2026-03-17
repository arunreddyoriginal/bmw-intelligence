'use client'

import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  AreaChart, Area,
  ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  Brush
} from 'recharts'

/* ── Chart color palette — hardcoded, CSS vars cannot be read by Recharts ── */
const CHART_COLORS = [
  '#6366F1', // indigo
  '#06B6D4', // cyan
  '#F59E0B', // amber
  '#10B981', // emerald
  '#F43F5E', // rose
  '#8B5CF6', // violet
  '#0EA5E9', // sky
  '#84CC16', // lime
]

/* ── Shared axis / grid styles ── */
const AXIS_TICK = {
  fontFamily: 'Inter, sans-serif',
  fontSize: 10,
  fill: '#8B8B9A',
}

const GRID = {
  stroke: 'rgba(255,255,255,0.05)',
  strokeDasharray: '3 3',
  vertical: false,
}

const AXIS = {
  tick: AXIS_TICK,
  axisLine: false,
  tickLine: false,
}

/* ── Custom Tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null

  const isLight =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'light'

  return (
    <div style={{
      background: isLight ? '#F0F0F5' : '#1E1E2A',
      border: isLight
        ? '1px solid rgba(0,0,0,0.10)'
        : '1px solid rgba(255,255,255,0.10)',
      borderRadius: '10px',
      padding: '10px 14px',
      fontFamily: 'Inter, sans-serif',
      minWidth: '140px',
    }}>
      {label != null && (
        <div style={{
          fontSize: '11px',
          color: '#8B8B9A',
          marginBottom: '6px',
          fontWeight: 500,
        }}>
          {label}
        </div>
      )}
      {payload.map((entry, i) => (
        <div key={i} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginTop: '4px',
        }}>
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: entry.color || CHART_COLORS[i % CHART_COLORS.length],
            flexShrink: 0,
          }} />
          <span style={{ fontSize: '11px', color: '#8B8B9A', flex: 1 }}>
            {entry.name}
          </span>
          <span style={{
            fontSize: '11px',
            color: isLight ? '#0A0A0F' : '#F1F1F3',
            fontWeight: 700,
          }}>
            {typeof entry.value === 'number'
              ? entry.value.toLocaleString()
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ── Bar Chart ── */
function RenderBarChart({ data, xKey, yKey, colorBy }) {
  if (colorBy && data.length > 0) {
    const categories = [...new Set(data.map(d => d[colorBy]))]
    const grouped = {}
    data.forEach(d => {
      if (!grouped[d[xKey]]) grouped[d[xKey]] = { [xKey]: d[xKey] }
      grouped[d[xKey]][d[colorBy]] = d[yKey]
    })
    const pivoted = Object.values(grouped)
    return (
      <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
        <BarChart data={pivoted} barGap={3} barCategoryGap="30%">
          <CartesianGrid {...GRID} />
          <XAxis dataKey={xKey} {...AXIS} />
          <YAxis {...AXIS} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Legend wrapperStyle={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', color: '#8B8B9A' }} />
          {categories.map((cat, i) => (
            <Bar key={cat} dataKey={cat} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[3, 3, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
      <BarChart data={data} barGap={3} barCategoryGap="30%">
        <CartesianGrid {...GRID} />
        <XAxis dataKey={xKey} {...AXIS} />
        <YAxis {...AXIS} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey={yKey} radius={[3, 3, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={1} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ── Line Chart ── */
function RenderLineChart({ data, xKey, yKey, colorBy }) {
  if (colorBy && data.length > 0) {
    const series = [...new Set(data.map(d => d[colorBy]))]
    const grouped = {}
    data.forEach(d => {
      if (!grouped[d[xKey]]) grouped[d[xKey]] = { [xKey]: d[xKey] }
      grouped[d[xKey]][d[colorBy]] = d[yKey]
    })
    const pivoted = Object.values(grouped).sort((a, b) => a[xKey] - b[xKey])
    return (
      <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
        <LineChart data={pivoted}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={xKey} {...AXIS} />
          <YAxis {...AXIS} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', color: '#8B8B9A' }} />
          {series.map((s, i) => (
            <Line
              key={s} type="monotone" dataKey={s}
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2.5} dot={false}
              activeDot={{ r: 5, fill: CHART_COLORS[i % CHART_COLORS.length], strokeWidth: 0 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    )
  }

  const sorted = [...data].sort((a, b) => a[xKey] - b[xKey])
  return (
    <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
      <LineChart data={sorted} margin={{ bottom: 20 }}>
        <CartesianGrid {...GRID} />
        <XAxis dataKey={xKey} {...AXIS} />
        <YAxis {...AXIS} />
        <Tooltip content={<CustomTooltip />} />
        <Brush
          dataKey={xKey}
          height={18}
          stroke="rgba(99,102,241,0.3)"
          fill="rgba(99,102,241,0.05)"
          travellerWidth={6}
          style={{ fontFamily: 'Inter, sans-serif', fontSize: 9 }}
        />
        <Line
          type="monotone" dataKey={yKey}
          stroke="#6366F1" strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, fill: '#6366F1', strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

/* ── Area Chart ── */
function RenderAreaChart({ data, xKey, yKey }) {
  const sorted = [...data].sort((a, b) => a[xKey] - b[xKey])
  return (
    <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
      <AreaChart data={sorted}>
        <defs>
          <linearGradient id="areaGradNew" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(99,102,241,0.25)" />
            <stop offset="100%" stopColor="rgba(99,102,241,0)" />
          </linearGradient>
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey={xKey} {...AXIS} />
        <YAxis {...AXIS} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone" dataKey={yKey}
          stroke="#6366F1" strokeWidth={2}
          fill="url(#areaGradNew)"
          dot={false}
          activeDot={{ r: 5, fill: '#6366F1', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ── Pie / Donut Chart ── */
function RenderPieChart({ data, xKey, yKey }) {
  return (
    <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
      <PieChart>
        <Pie
          data={data}
          cx="50%" cy="50%"
          innerRadius="55%"
          outerRadius="78%"
          dataKey={yKey}
          nameKey={xKey}
          paddingAngle={3}
          strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={val => (
            <span style={{ color: '#8B8B9A', fontFamily: 'Inter, sans-serif', fontSize: '10px' }}>
              {val}
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

/* ── Scatter Chart ── */
function RenderScatterChart({ data, xKey, yKey }) {
  return (
    <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
      <ScatterChart>
        <CartesianGrid {...GRID} />
        <XAxis dataKey={xKey} type="number" name={xKey} {...AXIS} />
        <YAxis dataKey={yKey} type="number" name={yKey} {...AXIS} />
        <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }} />
        <Scatter data={data} fill="#6366F1" fillOpacity={0.75} />
      </ScatterChart>
    </ResponsiveContainer>
  )
}

/* ── Main export — preserves exact existing prop interface ── */
export default function ChartRenderer({ chartType, data, xKey, yKey, colorBy }) {
  if (!data || data.length === 0) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100%', color: '#3F3F52',
        fontFamily: 'Inter, sans-serif', fontSize: '11px',
      }}>
        No data returned
      </div>
    )
  }

  const type = (chartType || 'bar').toLowerCase()

  if (type === 'line')    return <RenderLineChart  data={data} xKey={xKey} yKey={yKey} colorBy={colorBy} />
  if (type === 'area')    return <RenderAreaChart  data={data} xKey={xKey} yKey={yKey} />
  if (type === 'pie')     return <RenderPieChart   data={data} xKey={xKey} yKey={yKey} />
  if (type === 'donut')   return <RenderPieChart   data={data} xKey={xKey} yKey={yKey} />
  if (type === 'scatter') return <RenderScatterChart data={data} xKey={xKey} yKey={yKey} />
  return <RenderBarChart data={data} xKey={xKey} yKey={yKey} colorBy={colorBy} />
}