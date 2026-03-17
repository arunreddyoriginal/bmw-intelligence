'use client'

import { useState, useEffect, useRef } from 'react'
import ChartCard from './components/ChartCard'
import SkeletonCard from './components/SkeletonCard'
import WelcomeState from './components/WelcomeState'

/* ─────────────────────────────────────────────────────────────────
   STATIC KPI FALLBACK — shown while /api/stats loads
───────────────────────────────────────────────────────────────── */
const DEFAULT_KPIS = [
  { label: 'Avg Price',   value: '£22,733', sub: 'all models' },
  { label: 'Listings',    value: '10,781',  sub: '24 models'  },
  { label: 'Avg MPG',     value: '56.4',    sub: 'fleet avg'  },
  { label: 'Avg Mileage', value: '25,497',  sub: 'miles'      },
]
function clearChat() {
  setMessages([{
    role: 'ai',
    text: 'Hello. I have access to 10,781 BMW vehicle listings across 24 models. Ask me anything about price, mileage, fuel type, or performance.',
  }])
  setChartGroups([])
  setErrorMsg(null)
}
const DEFAULT_SUGGESTIONS = [
  'Avg price by model',
  'Diesel vs Petrol MPG',
  'Price trend by year',
]

/* ─────────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────────── */
export default function Page() {
  const [query, setQuery]           = useState('')
  const [messages, setMessages]     = useState([
    {
      role: 'ai',
      text: 'Hello. I have access to 10,781 BMW vehicle listings across 24 models. Ask me anything about price, mileage, fuel type, or performance.',
    },
  ])
  const [chartGroups, setChartGroups] = useState([])
  const [loading, setLoading]         = useState(false)
  const [loadStep, setLoadStep]       = useState(0)
  const [kpis, setKpis]               = useState(DEFAULT_KPIS)
  const [errorMsg, setErrorMsg]       = useState(null)

/* ── CSV upload state ─────────────────────────────────────── */
  const [uploadState, setUploadState]       = useState('idle')
  const [uploadedDataset, setUploadedDataset] = useState(null)
  const [recordCount, setRecordCount]       = useState('10,781')
  const [modelCount, setModelCount]         = useState('24')

  /* ── Dark / Light mode ────────────────────────────────────── */
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const chatEndRef = useRef(null)
  const inputRef   = useRef(null)

  /* ── Load real KPIs from backend on mount ─────────────────── */
  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(data => {
        if (data._source === 'fallback') return
        setKpis([
          { label: 'Avg Price',   value: data.avg_price,   sub: 'all models' },
          { label: 'Listings',    value: data.total,        sub: `${modelCount} models` },
          { label: 'Avg MPG',     value: data.avg_mpg,      sub: 'fleet avg'  },
          { label: 'Avg Mileage', value: data.avg_mileage,  sub: 'miles'      },
        ])
        setRecordCount(data.total)
      })
      .catch(() => {})
  }, [])

  /* ── Auto-scroll chat ─────────────────────────────────────── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /* ── CSV Upload ────────────────────────────────────────────── */
  async function handleCSVUpload(file) {
    if (!file) return
    setUploadState('uploading')

    setMessages(prev => [...prev, {
      role: 'ai',
      text: `Uploading "${file.name}"… detecting schema`,
    }])

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        throw new Error(data.message || `Upload failed (${res.status})`)
      }

      setUploadState('done')
      setUploadedDataset(data)
      setRecordCount(data.rows?.toLocaleString?.() || String(data.rows))

      fetch('/api/stats')
        .then(r => r.json())
        .then(d => {
          if (d._source === 'fallback') return
          setKpis([
            { label: 'Avg Price',   value: d.avg_price,  sub: 'all fields'   },
            { label: 'Listings',    value: d.total,       sub: 'loaded rows'  },
            { label: 'Avg MPG',     value: d.avg_mpg,     sub: 'if available' },
            { label: 'Avg Mileage', value: d.avg_mileage, sub: 'if available' },
          ])
          setRecordCount(d.total)
        })
        .catch(() => {})

      const colList = (data.columns || []).slice(0, 6).join(', ')
      const more    = data.columns?.length > 6 ? ` + ${data.columns.length - 6} more` : ''

      setMessages(prev => [...prev, {
        role: 'ai',
        text: `✓ "${file.name}" loaded — ${data.rows?.toLocaleString()} rows detected.\nColumns: ${colList}${more}.\nYou can now query this data.`,
      }])

      setChartGroups([])
      setErrorMsg(null)

    } catch (err) {
      setUploadState('error')
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `Upload failed: ${err.message}`,
        isError: true,
      }])
    }
  }

  /* ── Submit NL query ──────────────────────────────────────── */
  async function handleSubmit(q) {
    const text = (q || query).trim()
    if (!text || loading) return

    setQuery('')
    setErrorMsg(null)
    setMessages(prev => [...prev, { role: 'user', text }])
    setLoading(true)
    setLoadStep(0)

    const stepTimer = setInterval(() => {
      setLoadStep(prev => Math.min(prev + 1, 3))
    }, 900)

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, history: messages }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || `Server error ${res.status}`)
      }

      const data = await res.json()
      if (data.error) throw new Error(data.message || 'Cannot answer this query')

      const charts = data.charts || [data]
      setChartGroups(prev => [...prev, { id: Date.now(), charts, query: text }])
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `${charts.length > 1 ? charts.length + ' charts generated' : 'Chart generated'}. ${charts[0]?.insight || ''}`,
      }])
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong.')
      setMessages(prev => [...prev, {
        role: 'ai',
        text: `I couldn't answer that. ${err.message || 'Try rephrasing your question.'}`,
        isError: true,
      }])
    } finally {
      clearInterval(stepTimer)
      setLoading(false)
      setLoadStep(0)
    }
  }

  function clearChat() {
  setMessages([{
    role: 'ai',
    text: 'Hello. I have access to 10,781 BMW vehicle listings across 24 models. Ask me anything about price, mileage, fuel type, or performance.',
  }])
  setChartGroups([])
  setErrorMsg(null)
}

function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

async function handleResetToBMW() {
  setMessages(prev => [...prev, {
    role: 'ai',
    text: 'Resetting to BMW dataset...',
  }])
  try {
    const res = await fetch('/api/reset', {
      method: 'POST',
    })
    const data = await res.json()
    setUploadedDataset(null)
    setRecordCount('10,781')
    setKpis(DEFAULT_KPIS)
    setChartGroups([])
    setMessages(prev => [...prev, {
      role: 'ai',
      text: `✓ ${data.message} Ready to query BMW data.`,
    }])
  } catch (err) {
    setMessages(prev => [...prev, {
      role: 'ai',
      text: `Reset failed: ${err.message}`,
      isError: true,
    }])
  }
}
  /* ── Render ───────────────────────────────────────────────── */
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: 'var(--bg-base)',
      overflow: 'hidden',
    }}>

      {/* ── TOP BAR ── */}
      <header style={{
        background: 'var(--bg-surface)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-dim)',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        flexShrink: 0,
        zIndex: 10,
      }}>
        {/* Left — Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
            <rect x="0" y="10" width="6" height="4" rx="1" fill="#6366F1" />
            <rect x="8" y="6" width="6" height="8" rx="1" fill="#6366F1" opacity="0.75" />
            <rect x="16" y="2" width="6" height="12" rx="1" fill="#6366F1" opacity="0.5" />
          </svg>
          <span style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px', fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '0.01em',
          }}>
            BMW Intelligence
          </span>
          <div style={{ width: 1, height: 14, background: 'var(--border-dim)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: 'var(--color-green)',
              boxShadow: '0 0 0 3px rgba(16,185,129,0.2)',
            }} />
            <span style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '9px', fontWeight: 600,
              color: 'var(--color-green)',
              letterSpacing: '0.1em',
            }}>
              AI READY
            </span>
          </div>
        </div>

        {/* Right — Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {uploadedDataset ? (
            <span style={{
              fontFamily: 'Inter, sans-serif', fontSize: '10px',
              color: '#F59E0B',
              border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: '6px', padding: '3px 10px',
            }}>
              {uploadedDataset.filename} · {recordCount} rows
            </span>
          ) : (
            <span style={{
              fontFamily: 'Inter, sans-serif', fontSize: '10px',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-dim)',
              borderRadius: '6px', padding: '3px 10px',
            }}>
              {recordCount} records
            </span>
          )}

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(prev => !prev)}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-default)',
              borderRadius: '8px',
              width: '30px', height: '30px',
              fontSize: '14px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-primary)', flexShrink: 0,
            }}
          >
            {isDark ? '☀' : '☾'}
          </button>
{/* Reset to BMW button — only show when custom CSV is loaded */}
{uploadedDataset && (
  <button
    onClick={handleResetToBMW}
    style={{
      background: 'transparent',
      border: '1px solid rgba(245,158,11,0.3)',
      color: '#F59E0B',
      fontFamily: 'Inter, sans-serif',
      fontSize: '10px', fontWeight: 600,
      borderRadius: '8px', padding: '4px 14px',
      cursor: 'pointer', height: '30px',
      whiteSpace: 'nowrap',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.1)'}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
  >
    ↺ Reset to BMW
  </button>
)}	
          {/* Upload CSV */}
          <label style={{
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent-border)',
            color: 'var(--accent)',
            fontFamily: 'Inter, sans-serif',
            fontSize: '10px', fontWeight: 600,
            borderRadius: '8px', padding: '4px 14px',
            cursor: uploadState === 'uploading' ? 'not-allowed' : 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            height: '30px', whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent-dim)'}
          >
            {uploadState === 'uploading' ? (
              <>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  border: '1.5px solid rgba(99,102,241,0.3)',
                  borderTopColor: '#6366F1',
                  animation: 'spin 0.8s linear infinite',
                }} />
                Uploading…
              </>
            ) : '↑ Upload CSV'}
            <input
              type="file" accept=".csv" style={{ display: 'none' }}
              disabled={uploadState === 'uploading'}
              onChange={e => {
                if (e.target.files[0]) {
                  handleCSVUpload(e.target.files[0])
                  e.target.value = ''
                }
              }}
            />
          </label>
        </div>
      </header>

      {/* ── BODY ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── LEFT CHAT PANEL ── */}
        <aside style={{
          width: 280, flexShrink: 0,
          borderRight: '1px solid var(--border-dim)',
          background: 'var(--bg-surface)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
  padding: '10px 16px 6px',
  fontFamily: 'Inter, sans-serif',
  fontSize: '10px', fontWeight: 600,
  color: 'var(--text-muted)',
  letterSpacing: '0.1em', textTransform: 'uppercase',
  display: 'flex', alignItems: 'center',
  justifyContent: 'space-between',
}}>
  <span>Conversation</span>
  <button
    onClick={clearChat}
    title="Clear chat"
    style={{
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: 'var(--text-muted)',
      fontFamily: 'Inter, sans-serif',
      fontSize: '10px',
      padding: '0 4px',
    }}
    onMouseEnter={e => e.currentTarget.style.color = 'var(--color-red)'}
    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
  >
    ✕ Clear
  </button>
</div>
	  <button
  	    onClick={clearChat}
  	    title="Clear chat"
  	    style={{
  	    background: 'transparent',
       	    border: 'none',
    	    cursor: 'pointer',
 	    color: 'var(--text-muted)',
            fontFamily: 'Inter, sans-serif',
    	    fontSize: '10px',
    	    padding: '0 4px',
  	}}
 	 onMouseEnter={e => e.currentTarget.style.color = 'var(--color-red)'}
 	 onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
 	>
        ✕ Clear
	</button>
          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto',
            padding: '6px 12px',
            display: 'flex', flexDirection: 'column', gap: '8px',
          }}>
            {messages.slice(-20).map((m, i) => (
              <div key={i} style={{
                animation: 'slideIn 0.25s ease forwards',
                display: 'flex', flexDirection: 'column',
                alignItems: m.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '92%',
                  padding: '10px 14px',
                  borderRadius: m.role === 'user'
                    ? '12px 12px 3px 12px'
                    : '12px 12px 12px 3px',
                  background: m.role === 'user'
                    ? '#6366F1'
                    : m.isError
                      ? 'rgba(244,63,94,0.08)'
                      : 'var(--bg-raised)',
                  border: m.role === 'user'
                    ? 'none'
                    : m.isError
                      ? '1px solid rgba(244,63,94,0.2)'
                      : '1px solid var(--border-dim)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '12px', fontWeight: 400,
                  color: m.role === 'user'
                    ? '#FFFFFF'
                    : m.isError
                      ? 'var(--color-red)'
                      : 'var(--text-secondary)',
                  lineHeight: 1.6,
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
                }}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Suggestion chips */}
          <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {DEFAULT_SUGGESTIONS.map((s, i) => (
              <button key={i} onClick={() => handleSubmit(s)} style={{
                background: 'transparent',
                border: '1px solid var(--border-dim)',
                borderRadius: 8, padding: '5px 10px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '10px', fontWeight: 500,
                color: 'var(--text-muted)',
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--accent-border)'
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.background = 'var(--accent-dim)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-dim)'
                  e.currentTarget.style.color = 'var(--text-muted)'
                  e.currentTarget.style.background = 'transparent'
                }}
              >{s}</button>
            ))}
          </div>

          {/* Text input */}
          <div style={{ padding: '8px 12px 12px', borderTop: '1px solid var(--border-dim)' }}>
            <div style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-dim)',
              borderRadius: 10, padding: '8px 10px',
              display: 'flex', alignItems: 'flex-end', gap: 8,
              transition: 'border-color 0.2s',
            }}
              onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--accent-border)'}
              onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border-dim)'}
            >
              <textarea
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={uploadedDataset
                  ? `Query "${uploadedDataset.filename}"…`
                  : 'Ask about price, MPG, model…'
                }
                rows={2}
                style={{
                  flex: 1, background: 'transparent',
                  border: 'none', outline: 'none',
                  resize: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.5,
                  caretColor: 'var(--accent)',
                }}
              />
              <button
                onClick={() => handleSubmit()}
                disabled={!query.trim() || loading}
                style={{
                  width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                  background: query.trim() && !loading ? '#6366F1' : 'var(--bg-raised)',
                  border: '1px solid var(--border-dim)',
                  cursor: query.trim() && !loading ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6h8M7 3l3 3-3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <p style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '9px', color: 'var(--text-muted)',
              marginTop: 5, textAlign: 'right',
            }}>
              ↵ Enter to send
            </p>
          </div>
        </aside>

        {/* ── RIGHT DASHBOARD PANEL ── */}
        <main style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          overflow: 'hidden', background: 'var(--bg-base)',
        }}>

          {/* ── KPI Strip ── */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px', padding: '12px 16px',
            borderBottom: '1px solid var(--border-dim)', flexShrink: 0,
          }}>
            {[
              { label: 'Avg Price',   value: kpis[0]?.value, sub: kpis[0]?.sub, accent: 'var(--color-price)'   },
              { label: 'Listings',    value: kpis[1]?.value, sub: kpis[1]?.sub, accent: 'var(--color-count)'   },
              { label: 'Avg MPG',     value: kpis[2]?.value, sub: kpis[2]?.sub, accent: 'var(--color-mpg)'     },
              { label: 'Avg Mileage', value: kpis[3]?.value, sub: kpis[3]?.sub, accent: 'var(--color-mileage)' },
            ].map((k, i) => (
              <div key={i} style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-dim)',
                borderLeft: `4px solid ${k.accent}`,
                borderRadius: '12px',
                boxShadow: 'var(--shadow-card)',
                padding: '14px 18px',
              }}>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '9px', fontWeight: 600,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.1em',
                }}>
                  {k.label}
                </div>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '26px', fontWeight: 700,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  marginTop: '6px', lineHeight: 1,
                }}>
                  {k.value}
                </div>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '10px', fontWeight: 500,
                  color: k.accent, marginTop: '4px',
                }}>
                  {k.sub}
                </div>
              </div>
            ))}
          </div>

          {/* ── Chart Canvas ── */}
          <div style={{
            flex: 1, overflowY: 'auto',
            padding: 16,
            display: 'flex', flexDirection: 'column', gap: 14,
          }}>

            {/* Welcome state */}
            {chartGroups.length === 0 && !loading && (
              <WelcomeState
                onPromptClick={handleSubmit}
                uploadedDataset={uploadedDataset}
                recordCount={recordCount}
              />
            )}

            {/* Chart groups */}
            {chartGroups.map(group => (
              <div key={group.id} style={{
                display: 'flex', flexDirection: 'column', gap: 10,
                animation: 'fadeUp 0.4s ease forwards',
              }}>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '10px', fontWeight: 500,
                  color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <span style={{ color: 'var(--accent)' }}>▸</span>
                  {group.query}
                </div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: group.charts.length === 1
                    ? '1fr'
                    : group.charts.length === 2
                      ? '1.3fr 1fr'
                      : 'repeat(3, 1fr)',
                  gap: 10,
                }}>
                  {group.charts.map((chart, ci) => (
                    <div key={ci} style={{ minHeight: 300 }}>
                      <ChartCard chart={chart} onSuggestionClick={handleSubmit} />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Loading skeleton */}
            {loading && (
              <div style={{ animation: 'fadeUp 0.3s ease forwards' }}>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '10px', color: 'var(--text-muted)',
                  marginBottom: 10,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <span style={{ color: 'var(--accent)' }}>▸</span>
                  {messages[messages.length - 1]?.text}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 10 }}>
                  <SkeletonCard step={loadStep} recordCount={recordCount} />
                  <SkeletonCard step={Math.max(0, loadStep - 1)} recordCount={recordCount} />
                </div>
              </div>
            )}

            {/* Error card */}
            {errorMsg && (
              <div style={{
                background: 'rgba(244,63,94,0.06)',
                border: '1px solid rgba(244,63,94,0.2)',
                borderRadius: 12, padding: '14px 18px',
                animation: 'fadeUp 0.4s ease forwards',
              }}>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '13px', fontWeight: 600,
                  color: 'var(--color-red)', marginBottom: 6,
                }}>
                  Cannot answer this query
                </div>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '12px', color: 'var(--text-secondary)',
                  lineHeight: 1.6, marginBottom: 10,
                }}>
                  {errorMsg}
                </div>
                <div style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '11px', color: 'var(--text-muted)', marginBottom: 8,
                }}>
                  I can answer questions about:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['model price', 'MPG by fuel type', 'mileage trends', 'transmission types', 'price by year', 'engine size'].map(s => (
                    <button key={s}
                      onClick={() => { setErrorMsg(null); handleSubmit(`Show me ${s}`) }}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--border-dim)',
                        borderRadius: 16, padding: '4px 12px',
                        fontFamily: 'Inter, sans-serif', fontSize: '10px',
                        color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => {
                        e.target.style.borderColor = 'var(--accent-border)'
                        e.target.style.color = 'var(--accent)'
                        e.target.style.background = 'var(--accent-dim)'
                      }}
                      onMouseLeave={e => {
                        e.target.style.borderColor = 'var(--border-dim)'
                        e.target.style.color = 'var(--text-muted)'
                        e.target.style.background = 'transparent'
                      }}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}