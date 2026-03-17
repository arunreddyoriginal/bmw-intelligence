'use client'

import { useState } from 'react'
import ChartRenderer from './ChartRenderer'

export default function ChartCard({ chart, onSuggestionClick }) {
  const [isHovered, setIsHovered]   = useState(false)
  const [sqlOpen, setSqlOpen]       = useState(false)
  const [chipHovered, setChipHovered] = useState(null)

  const {
    title = 'Analysis',
    chart_type = 'bar',
    data = [],
    x_axis,
    y_axis,
    color_by,
    insight,
    sql,
    row_count,
    follow_up_suggestions = [],
  } = chart

  // Auto-detect keys from data if not provided
  const keys = data.length > 0 ? Object.keys(data[0]) : []
  const xKey = x_axis || keys[0] || 'name'
  const yKey = y_axis || keys[1] || 'value'

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: isHovered
          ? '1px solid rgba(99,102,241,0.3)'
          : '1px solid var(--border-dim)',
        borderRadius: '16px',
        boxShadow: isHovered
          ? '0 0 0 1px rgba(99,102,241,0.08), var(--shadow-card)'
          : 'var(--shadow-card)',
        transition: 'all 0.2s ease',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >

      {/* ── Header ── */}
      <div style={{
        padding: '14px 16px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
      }}>
        <span style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          flex: 1,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {title}
        </span>
        <span style={{
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent-border)',
          color: 'var(--accent)',
          fontFamily: 'Inter, sans-serif',
          fontSize: '9px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          borderRadius: '20px',
          padding: '2px 8px',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}>
          {chart_type}
        </span>
        {row_count != null && (
          <span style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '10px',
            fontWeight: 500,
            color: 'var(--color-mpg)',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}>
            {Number(row_count).toLocaleString()} rows
          </span>
        )}
      </div>

      {/* ── Chart Area — fixed 240px ── */}
      <div style={{
        height: '240px',
        background: 'transparent',
        padding: '8px 4px 4px',
      }}>
        <ChartRenderer
          chartType={chart_type}
          data={data}
          xKey={xKey}
          yKey={yKey}
          colorBy={color_by}
        />
      </div>

      {/* ── AI Insight ── */}
      {insight && (
        <div style={{ padding: '0 12px 8px' }}>
          <div style={{
            background: 'var(--accent-glow)',
            borderLeft: '3px solid var(--accent)',
            borderRadius: '0 8px 8px 0',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0',
          }}>
            <span style={{
              background: 'var(--accent-dim)',
              color: 'var(--accent)',
              fontFamily: 'Inter, sans-serif',
              fontSize: '9px',
              fontWeight: 700,
              borderRadius: '4px',
              padding: '2px 6px',
              marginRight: '8px',
              flexShrink: 0,
              alignSelf: 'flex-start',
              marginTop: '1px',
            }}>
              AI
            </span>
            <span style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
            }}>
              {insight}
            </span>
          </div>
        </div>
      )}

      {/* ── SQL Toggle ── */}
      {sql && (
        <div style={{ padding: '0 16px 8px' }}>
          <button
            style={{
              background: 'none',
              border: 'none',
              padding: '4px 0',
              fontFamily: 'Inter, sans-serif',
              fontSize: '10px',
              fontWeight: 500,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            onClick={() => setSqlOpen(v => !v)}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <span style={{
              display: 'inline-block',
              transform: sqlOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
              fontSize: '12px',
            }}>
              ›
            </span>
            View SQL
          </button>
          {sqlOpen && (
            <pre style={{
              background: 'var(--accent-glow)',
              border: '1px solid var(--accent-border)',
              borderRadius: '8px',
              fontFamily: "'JetBrains Mono', 'Courier New', monospace",
              fontSize: '10px',
              color: 'var(--accent)',
              lineHeight: 1.9,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              padding: '10px 12px',
              marginTop: '6px',
            }}>
              {sql}
            </pre>
          )}
        </div>
      )}

      {/* ── Follow-up Chips ── */}
      {follow_up_suggestions.length > 0 && (
        <div style={{
          padding: '0 16px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
        }}>
          {follow_up_suggestions.slice(0, 3).map((s, i) => (
            <button
              key={i}
              style={{
                background: chipHovered === i ? 'var(--accent-dim)' : 'transparent',
                border: chipHovered === i
                  ? '1px solid var(--accent-border)'
                  : '1px solid var(--border-dim)',
                borderRadius: '20px',
                padding: '4px 12px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '10px',
                color: chipHovered === i ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={() => setChipHovered(i)}
              onMouseLeave={() => setChipHovered(null)}
              onClick={() => onSuggestionClick && onSuggestionClick(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}