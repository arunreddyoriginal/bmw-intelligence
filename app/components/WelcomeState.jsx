'use client'

const BMW_PROMPTS = [
  {
    title: 'Price by model',
    desc: 'Compare average listing price across all BMW models',
    query: 'Show me the average price for each BMW model sorted from highest to lowest',
  },
  {
    title: 'Diesel vs Petrol',
    desc: 'Compare price and fuel efficiency between fuel types',
    query: 'Compare average price and average MPG between diesel and petrol vehicles',
  },
  {
    title: 'Price trend over years',
    desc: 'How listing prices changed from 2015 to 2020',
    query: 'Show how the average price changed year by year from 2015 to 2020',
  },
  {
    title: 'Engine size impact',
    desc: 'Does engine size correlate with price?',
    query: 'Show the relationship between engine size and price using a scatter chart',
  },
  {
    title: 'Transmission breakdown',
    desc: 'Share of automatic vs manual vs semi-auto',
    query: 'Show the distribution of transmission types across all listings',
  },
  {
    title: 'Top value models',
    desc: 'Best MPG vs lowest average price',
    query: 'Which models offer the best fuel efficiency under £20,000 average price',
  },
]

export default function WelcomeState({ onPromptClick, uploadedDataset, recordCount }) {
  // When a custom CSV is loaded, generate generic prompts from its columns
  const prompts = uploadedDataset
    ? generatePromptsFromDataset(uploadedDataset)
    : BMW_PROMPTS

  const headline = uploadedDataset
    ? `"${uploadedDataset.filename}" is ready`
    : 'Your BMW data is ready'

  const subtext = uploadedDataset
    ? `${(recordCount || uploadedDataset.rows)?.toLocaleString?.()} rows · ${(uploadedDataset.columns || []).length} columns detected. Ask anything in plain English.`
    : 'Ask any question about 10,781 BMW listings in plain English. Charts appear here instantly.'

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 20px',
      gap: 28,
    }}>
      {/* Icon + heading */}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: uploadedDataset ? 'rgba(255,159,10,0.1)' : 'rgba(10,132,255,0.1)',
          border: `1px solid ${uploadedDataset ? 'rgba(255,159,10,0.2)' : 'rgba(10,132,255,0.2)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.3s',
        }}>
          {uploadedDataset ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="3" y="3" width="16" height="3" rx="1.5" fill="#FF9F0A" opacity="0.6"/>
              <rect x="3" y="9" width="16" height="3" rx="1.5" fill="#FF9F0A" opacity="0.8"/>
              <rect x="3" y="15" width="10" height="3" rx="1.5" fill="#FF9F0A"/>
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="2" y="12" width="4" height="8" rx="1.5" fill="#0A84FF" opacity="0.6"/>
              <rect x="9" y="7" width="4" height="13" rx="1.5" fill="#0A84FF" opacity="0.8"/>
              <rect x="16" y="3" width="4" height="17" rx="1.5" fill="#0A84FF"/>
            </svg>
          )}
        </div>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700,
            color: '#F5F5F7', letterSpacing: '-0.02em', marginBottom: 5,
          }}>
            {headline}
          </h2>
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: 12, color: '#48484F',
            lineHeight: 1.6, maxWidth: 320,
          }}>
            {subtext}
          </p>
          {/* Column list for uploaded data */}
          {uploadedDataset && uploadedDataset.columns?.length > 0 && (
            <div style={{
              marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center',
            }}>
              {uploadedDataset.columns.slice(0, 8).map(col => (
                <span key={col} style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9,
                  color: '#FF9F0A', background: 'rgba(255,159,10,0.08)',
                  border: '1px solid rgba(255,159,10,0.2)',
                  borderRadius: 4, padding: '2px 6px',
                }}>
                  {col}
                </span>
              ))}
              {uploadedDataset.columns.length > 8 && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: '#48484F' }}>
                  +{uploadedDataset.columns.length - 8} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Prompt cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8,
        width: '100%',
        maxWidth: 680,
      }}>
        {prompts.slice(0, 6).map((p, i) => (
          <button
            key={i}
            onClick={() => onPromptClick(p.query)}
            style={{
              background: '#111114',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 10, padding: '12px 14px',
              cursor: 'pointer', textAlign: 'left',
              transition: 'all 0.18s',
              display: 'flex', flexDirection: 'column', gap: 4,
              animation: `fadeUp 0.4s ease ${i * 0.07}s both`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#18181C'
              e.currentTarget.style.borderColor = uploadedDataset
                ? 'rgba(255,159,10,0.25)'
                : 'rgba(10,132,255,0.25)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#111114'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 600, color: '#F5F5F7' }}>
              {p.title}
            </span>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: '#48484F', lineHeight: 1.5 }}>
              {p.desc}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Auto-generate prompts from any uploaded CSV columns ─────── */
function generatePromptsFromDataset({ columns = [], filename = 'data' }) {
  const cols = columns.map(c => c.toLowerCase())

  // Detect common column types
  const hasText = columns.filter(c => {
    const cl = c.toLowerCase()
    return !['id','year','date','price','amount','value','count','total','avg','sum','min','max'].some(k => cl.includes(k))
  })
  const hasNumeric = columns.filter(c => {
    const cl = c.toLowerCase()
    return ['price','amount','value','count','total','avg','sum','revenue','sales','quantity','rate','score'].some(k => cl.includes(k))
  })
  const hasDate = columns.find(c => ['year','date','month','week','time','period','quarter'].some(k => c.toLowerCase().includes(k)))

  const prompts = []
  const source = filename.replace(/\.[^.]+$/, '')

  if (hasNumeric.length > 0 && hasText.length > 0) {
    prompts.push({
      title: `${hasText[0]} breakdown`,
      desc: `Average ${hasNumeric[0]} grouped by ${hasText[0]}`,
      query: `Show the average ${hasNumeric[0]} for each ${hasText[0]}, sorted highest to lowest`,
    })
  }

  if (hasText.length > 1) {
    prompts.push({
      title: `Distribution`,
      desc: `How ${hasText[0]} values are distributed`,
      query: `Show the count distribution of ${hasText[0]} as a pie chart`,
    })
  }

  if (hasDate && hasNumeric.length > 0) {
    prompts.push({
      title: 'Trend over time',
      desc: `How ${hasNumeric[0]} changed over ${hasDate}`,
      query: `Show the trend of ${hasNumeric[0]} over ${hasDate} as a line chart`,
    })
  }

  if (hasNumeric.length >= 2) {
    prompts.push({
      title: 'Correlation',
      desc: `Relationship between ${hasNumeric[0]} and ${hasNumeric[1]}`,
      query: `Show a scatter chart of ${hasNumeric[0]} vs ${hasNumeric[1]}`,
    })
  }

  if (hasText.length > 0 && hasNumeric.length > 0) {
    prompts.push({
      title: 'Top 10',
      desc: `Highest ${hasNumeric[0]} entries`,
      query: `Show the top 10 ${hasText[0]} by ${hasNumeric[0]}`,
    })
  }

  prompts.push({
    title: 'Overview',
    desc: 'Summary statistics across all columns',
    query: `Give me a summary overview of the ${source} dataset with key statistics`,
  })

  // Pad up to 6
  while (prompts.length < 6) {
    prompts.push({
      title: 'Custom query',
      desc: 'Type your own question below',
      query: `Show me insights from the ${source} dataset`,
    })
  }

  return prompts.slice(0, 6)
}
