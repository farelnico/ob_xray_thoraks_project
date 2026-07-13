'use client'

import type { ModelResult } from '../page'

interface MetricCardsProps {
  results: ModelResult[]
}

export default function MetricCards({ results }: MetricCardsProps) {
  if (results.length === 0) return null

  /* Aggregate across models */
  const totalDetections = results.reduce((s, r) => s + r.summary.total, 0)
  const totalTBC        = results.reduce((s, r) => s + r.summary.tbc, 0)
  const totalNormal     = results.reduce((s, r) => s + r.summary.normal, 0)
  const avgConf         = results.reduce((s, r) => s + r.summary.avg_confidence, 0) / results.length
  const maxConf         = Math.max(...results.map(r => r.summary.max_confidence))
  const modelCount      = results.length

  const cards = [
    {
      icon: <ScanIcon />,
      label: 'Total Deteksi',
      value: String(totalDetections),
      sub: `${modelCount} model`,
      accentColor: 'var(--color-text-primary)',
      bg: 'var(--color-surface)',
    },
    {
      icon: <TBCIcon />,
      label: 'TBC Terdeteksi',
      value: String(totalTBC),
      sub: totalTBC > 0 ? 'Perlu perhatian' : 'Tidak ada',
      accentColor: totalTBC > 0 ? '#DC2626' : '#16A34A',
      bg: totalTBC > 0 ? 'var(--red-50)' : '#F0FDF4',
      border: totalTBC > 0 ? 'var(--red-100)' : '#BBF7D0',
    },
    {
      icon: <NormalIcon />,
      label: 'Area Normal',
      value: String(totalNormal),
      sub: 'Tidak ada anomali',
      accentColor: '#16A34A',
      bg: 'var(--color-surface)',
    },
    {
      icon: <ConfIcon />,
      label: 'Avg Confidence',
      value: `${(avgConf * 100).toFixed(1)}%`,
      sub: `Max ${(maxConf * 100).toFixed(1)}%`,
      accentColor: 'var(--teal-600)',
      bg: 'var(--teal-50)',
      border: 'rgba(29,158,117,0.2)',
    },
  ]

  return (
    <div className="animate-fade-in stagger" style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
      gap: 12,
    }}>
      {cards.map((card, i) => (
        <MetricCard key={i} {...card} animDelay={i * 60} />
      ))}
    </div>
  )
}

/* ─── Single Metric Card ─────────────────────────────────── */
interface MetricCardProps {
  icon:         React.ReactNode
  label:        string
  value:        string
  sub:          string
  accentColor:  string
  bg:           string
  border?:      string
  animDelay:    number
}

function MetricCard({ icon, label, value, sub, accentColor, bg, border, animDelay }: MetricCardProps) {
  return (
    <div
      className="animate-fade-in"
      style={{
        background: bg,
        border: `1px solid ${border || 'var(--color-border)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        animationDelay: `${animDelay}ms`,
        transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Top row: icon + label */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <div style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          background: 'rgba(255,255,255,0.7)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <span style={{
          fontSize: '11px',
          fontWeight: 500,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
          lineHeight: 1.2,
        }}>
          {label}
        </span>
      </div>

      {/* Value */}
      <div>
        <div style={{
          fontSize: '28px',
          fontWeight: 600,
          color: accentColor,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          fontFamily: 'var(--font-mono)',
        }}>
          {value}
        </div>
        <div style={{
          fontSize: '11px',
          color: 'var(--color-text-muted)',
          marginTop: 4,
        }}>
          {sub}
        </div>
      </div>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────── */
function ScanIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V5a2 2 0 012-2h2"/>
      <path d="M17 3h2a2 2 0 012 2v2"/>
      <path d="M21 17v2a2 2 0 01-2 2h-2"/>
      <path d="M7 21H5a2 2 0 01-2-2v-2"/>
      <line x1="7" y1="12" x2="17" y2="12"/>
    </svg>
  )
}

function TBCIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}

function NormalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  )
}

function ConfIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="var(--teal-600)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6"  y1="20" x2="6"  y2="14"/>
    </svg>
  )
}
