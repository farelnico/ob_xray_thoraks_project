'use client'

import type { ModelResult } from '../page'

interface DiagnosisBannerProps {
  hasTBC:   boolean
  results:  ModelResult[]
}

export default function DiagnosisBanner({ hasTBC, results }: DiagnosisBannerProps) {
  const allTBC    = results.every(r => r.diagnosis === 'TERINDIKASI TBC')
  const consensus = results.length > 1

  const bg      = hasTBC ? '#FFF7ED' : '#F0FDF4'
  const border  = hasTBC ? '#FED7AA' : '#BBF7D0'
  const iconBg  = hasTBC ? '#FFEDD5' : '#DCFCE7'
  const titleC  = hasTBC ? '#9A3412' : '#14532D'
  const subC    = hasTBC ? '#C2410C' : '#166534'

  return (
    <div
      className="animate-fade-in"
      style={{
        padding: '14px 18px',
        borderRadius: 'var(--radius-lg)',
        background: bg,
        border: `1px solid ${border}`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 14,
      }}
    >
      {/* Icon */}
      <div style={{
        width: 40,
        height: 40,
        borderRadius: 10,
        background: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: 1,
      }}>
        {hasTBC ? <WarningIcon /> : <CheckCircleIcon />}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '15px',
          fontWeight: 600,
          color: titleC,
          marginBottom: 3,
          letterSpacing: '-0.01em',
        }}>
          {hasTBC
            ? allTBC
              ? 'Terindikasi TBC — Semua model mendeteksi anomali'
              : 'Terindikasi TBC — Salah satu model mendeteksi anomali'
            : 'Tidak Terindikasi TBC — Hasil normal'
          }
        </div>

        <div style={{ fontSize: '12px', color: subC, marginBottom: consensus ? 10 : 0 }}>
          {hasTBC
            ? 'Hasil ini bersifat indikatif. Harap konfirmasi dengan tenaga medis atau radiolog profesional.'
            : 'Tidak ditemukan indikasi TBC pada gambar X-Ray ini. Tetap konsultasikan dengan dokter jika ada gejala klinis.'
          }
        </div>

        {/* Per-model badges */}
        {consensus && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            {results.map(r => {
              const isTBC  = r.diagnosis === 'TERINDIKASI TBC'
              const bg2    = isTBC ? '#FFEDD5' : '#DCFCE7'
              const color2 = isTBC ? '#9A3412'  : '#14532D'
              const maxConf = r.summary.max_confidence
              return (
                <span key={r.model} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: '11px',
                  fontWeight: 500,
                  padding: '3px 9px',
                  borderRadius: 99,
                  background: bg2,
                  color: color2,
                  border: `1px solid ${isTBC ? '#FED7AA' : '#BBF7D0'}`,
                }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
                    {r.model}
                  </span>
                  <span style={{ opacity: 0.6 }}>·</span>
                  {isTBC ? 'TBC' : 'Normal'}
                  <span style={{ opacity: 0.6 }}>·</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    {(maxConf * 100).toFixed(1)}%
                  </span>
                </span>
              )
            })}
          </div>
        )}
      </div>

      {/* Right: disclaimer */}
      <div style={{
        flexShrink: 0,
        fontSize: '10px',
        color: subC,
        background: iconBg,
        border: `1px solid ${border}`,
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px',
        maxWidth: 120,
        textAlign: 'center',
        lineHeight: 1.5,
        alignSelf: 'center',
      }}>
        Bukan diagnosis medis resmi
      </div>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────── */
function WarningIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="#EA580C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  )
}
