'use client'

import { useCallback, useState } from 'react'

interface UploadZoneProps {
  onFileSelect: (file: File) => void
  previewUrl:   string | null
  fileName?:    string
  isLoading:    boolean
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/bmp']

export default function UploadZone({ onFileSelect, previewUrl, fileName, isLoading }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragError, setDragError]   = useState<string | null>(null)

  const validateAndSelect = useCallback((file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      setDragError('Format tidak didukung. Gunakan JPG, PNG, atau BMP.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setDragError('Ukuran file maksimal 20MB.')
      return
    }
    setDragError(null)
    onFileSelect(file)
  }, [onFileSelect])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) validateAndSelect(file)
  }, [validateAndSelect])

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }
  const onDragLeave = () => setIsDragging(false)

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) validateAndSelect(file)
    e.target.value = ''
  }

  /* ── with preview ── */
  if (previewUrl) {
    return (
      <div className="card animate-fade-in" style={{ overflow: 'hidden' }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ImageIcon />
            <span style={{ fontSize: '13px', fontWeight: 500 }}>Gambar X-Ray</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: '11px',
              color: 'var(--color-text-muted)',
              maxWidth: 200,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {fileName}
            </span>
            <span className="badge badge-teal">Siap</span>
          </div>
        </div>

        <div style={{
          background: '#0d1117',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          minHeight: 260,
          position: 'relative',
        }}>
          {isLoading && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(13,17,23,0.75)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              zIndex: 2,
            }}>
              <ScanningAnimation />
              <p style={{ color: 'var(--teal-200)', fontSize: '13px', fontWeight: 500 }}>
                Sedang mendeteksi...
              </p>
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="X-Ray preview"
            style={{
              maxHeight: 360,
              maxWidth: '100%',
              objectFit: 'contain',
              borderRadius: 6,
              filter: isLoading ? 'brightness(0.4)' : 'brightness(1)',
              transition: 'filter var(--transition-base)',
            }}
          />
        </div>

        <div style={{ padding: '10px 16px', background: 'var(--slate-50)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <InfoIcon />
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            Pilih model dan atur confidence di sidebar, lalu klik tombol{' '}
            <strong style={{ color: 'var(--color-accent)' }}>Deteksi</strong>
          </span>
        </div>
      </div>
    )
  }

  /* ── empty drop zone ── */
  return (
    <div className="card animate-fade-in">
      <label
        htmlFor="xray-upload"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: '48px 24px',
          cursor: 'pointer',
          borderRadius: 'inherit',
          background: isDragging
            ? 'var(--teal-50)'
            : 'transparent',
          border: isDragging
            ? '2px dashed var(--teal-400)'
            : '2px dashed transparent',
          transition: 'all var(--transition-base)',
          minHeight: 280,
        }}
      >
        <input
          id="xray-upload"
          type="file"
          accept=".jpg,.jpeg,.png,.bmp"
          style={{ display: 'none' }}
          onChange={onInputChange}
        />

        {/* Icon */}
        <div style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          background: isDragging ? 'rgba(29,158,117,0.12)' : 'var(--slate-100)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all var(--transition-base)',
          border: isDragging ? '1.5px solid var(--teal-200)' : '1px solid var(--color-border)',
        }}>
          <UploadCloudIcon active={isDragging} />
        </div>

        {/* Text */}
        <div style={{ textAlign: 'center' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: 500,
            color: isDragging ? 'var(--teal-600)' : 'var(--color-text-primary)',
            marginBottom: 4,
          }}>
            {isDragging ? 'Lepaskan untuk upload' : 'Drag & drop gambar X-Ray'}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            atau{' '}
            <span style={{ color: 'var(--color-accent)', fontWeight: 500 }}>browse file</span>
            {' '}dari komputer
          </p>
        </div>

        {/* Format info */}
        <div style={{ display: 'flex', gap: 6 }}>
          {['JPG', 'PNG', 'BMP'].map(fmt => (
            <span key={fmt} className="badge badge-neutral">{fmt}</span>
          ))}
          <span className="badge badge-neutral">Max 20MB</span>
        </div>

        {/* Error */}
        {dragError && (
          <div style={{
            padding: '8px 12px',
            background: 'var(--red-50)',
            border: '1px solid var(--red-100)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--red-600)',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <AlertIcon />
            {dragError}
          </div>
        )}
      </label>
    </div>
  )
}

/* ─── Scanning Animation ─────────────────────────────────── */
function ScanningAnimation() {
  return (
    <div style={{ position: 'relative', width: 56, height: 56 }}>
      <style>{`
        @keyframes scan-line {
          0%   { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(56px); opacity: 0; }
        }
        @keyframes rotate-ring {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(29,158,117,0.2)" strokeWidth="2"/>
        <circle cx="28" cy="28" r="24" fill="none" stroke="var(--teal-400)" strokeWidth="2"
          strokeDasharray="40 110" strokeLinecap="round"
          style={{ transformOrigin: '28px 28px', animation: 'rotate-ring 1s linear infinite' }}
        />
      </svg>
      <div style={{
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        height: 1.5,
        background: 'var(--teal-400)',
        borderRadius: 99,
        boxShadow: '0 0 6px var(--teal-400)',
        animation: 'scan-line 1s ease-in-out infinite',
      }} />
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────── */
function UploadCloudIcon({ active }: { active: boolean }) {
  const color = active ? 'var(--teal-400)' : 'var(--slate-400)'
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16"/>
      <line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="var(--slate-400)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="var(--red-600)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  )
}
