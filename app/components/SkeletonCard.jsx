'use client'

const getSteps = (recordCount = '10,781') => [
  'Analysing your question…',
  'Generating SQL query…',
  `Querying ${recordCount} records…`,
  'Rendering chart…',
]

export default function SkeletonCard({ step = 0, recordCount = '10,781' }) {
  const steps = getSteps(recordCount)

  return (
    <div style={{
      background: '#18181C',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 14,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      minHeight: 280,
    }}>
      {/* Header skeleton */}
      <div style={{ padding: '14px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ height: 14, width: '55%', borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 10, width: '25%', borderRadius: 3 }} />
      </div>

      {/* Chart area skeleton — animated bars */}
      <div style={{ flex: 1, padding: '16px', display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        {[65, 45, 80, 55, 35, 70, 50].map((h, i) => (
          <div
            key={i}
            className="skeleton"
            style={{
              flex: 1,
              height: `${h}%`,
              borderRadius: '3px 3px 0 0',
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>

      {/* Status footer */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.05)',
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        {/* Spinner */}
        <div style={{
          width: 12, height: 12, borderRadius: '50%',
          border: '1.5px solid rgba(10,132,255,0.2)',
          borderTopColor: '#0A84FF',
          animation: 'spin 0.8s linear infinite',
          flexShrink: 0,
        }} />

        {/* Step messages */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {steps.map((s, i) => (
            <span key={i} style={{
              fontFamily: 'var(--font-mono)', fontSize: 10,
              color: i === step ? '#0A84FF' : i < step ? '#32D74B' : '#1E1E24',
              display: 'flex', alignItems: 'center', gap: 6,
              transition: 'color 0.3s',
            }}>
              {i < step && <span style={{ color: '#32D74B' }}>✓</span>}
              {i === step && (
                <span style={{
                  width: 4, height: 4, borderRadius: '50%',
                  background: '#0A84FF',
                  animation: 'pulse 1s ease infinite',
                  display: 'inline-block',
                }} />
              )}
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
