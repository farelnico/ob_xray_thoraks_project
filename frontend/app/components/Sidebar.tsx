'use client'

import { useRef } from 'react'
import type { ModelOption } from '../page'

interface SidebarProps {
  selectedModel:      ModelOption
  onModelChange:      (m: ModelOption) => void
  confidence:         number
  onConfidenceChange: (v: number) => void
  onFileSelect:       (f: File) => void
  onDetect:           () => void
  hasFile:            boolean
  isLoading:          boolean
  fileName?:          string
}

const MODELS: { id: ModelOption; name: string; desc: string; badge: string }[] = [
  { id: 'rtdetr',  name: 'RT-DETR',           desc: 'Real-Time Detection Transformer', badge: 'teal' },
  { id: 'yolov8',  name: 'YOLOv8',            desc: 'You Only Look Once v8',            badge: 'blue' },
  { id: 'both',    name: 'Bandingkan Keduanya', desc: 'RT-DETR vs YOLOv8 side-by-side', badge: 'neutral' },
]

export default function Sidebar({
  selectedModel, onModelChange,
  confidence, onConfidenceChange,
  onFileSelect, onDetect,
  hasFile, isLoading, fileName,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
    e.target.value = ''
  }

  const confPercent = Math.round(confidence * 100)

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      minWidth: 'var(--sidebar-width)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      overflow: 'hidden',
    }}>

      {/* ── Logo & Status ── */}
      <div style={{ padding: '16px 16px 14px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'var(--teal-50)',
            border: '1px solid rgba(29,158,117,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <LungsIcon />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
              TBC X-Ray
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', lineHeight: 1.3 }}>
              Thorax Detector
            </div>
          </div>
        </div>

        {/* Status badges */}
        <div style={{ display: 'flex', gap: 5 }}>
          <StatusBadge color="teal" label="API" connected />
          <StatusBadge color="blue" label="GPU" connected />
          <StatusBadge color="neutral" label="v2.0" />
        </div>
      </div>

      {/* ── Upload File ── */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <SectionLabel>Upload X-Ray</SectionLabel>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/bmp"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: '100%',
            padding: '10px',
            border: `1.5px dashed ${hasFile ? 'var(--teal-200)' : 'var(--slate-300)'}`,
            borderRadius: 'var(--radius-md)',
            background: hasFile ? 'var(--teal-50)' : 'var(--slate-50)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            transition: 'all var(--transition-base)',
            textAlign: 'left',
          }}
          onMouseEnter={e => {
            if (!hasFile) {
              const el = e.currentTarget
              el.style.borderColor = 'var(--teal-200)'
              el.style.background = 'var(--teal-50)'
            }
          }}
          onMouseLeave={e => {
            if (!hasFile) {
              const el = e.currentTarget
              el.style.borderColor = 'var(--slate-300)'
              el.style.background = 'var(--slate-50)'
            }
          }}
        >
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: hasFile ? 'rgba(29,158,117,0.12)' : 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            {hasFile ? <CheckIcon /> : <UploadIcon />}
          </div>
          <div style={{ minWidth: 0 }}>
            {hasFile ? (
              <>
                <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--teal-600)', lineHeight: 1.2 }}>
                  File dipilih
                </div>
                <div style={{
                  fontSize: '11px',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 140,
                }}>
                  {fileName}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
                  Browse file
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', lineHeight: 1.3 }}>
                  JPG, PNG, BMP
                </div>
              </>
            )}
          </div>
        </button>
      </div>

      {/* ── Model Selector ── */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <SectionLabel>Model</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {MODELS.map(m => (
            <ModelButton
              key={m.id}
              model={m}
              isActive={selectedModel === m.id}
              onClick={() => onModelChange(m.id)}
            />
          ))}
        </div>
      </div>

      {/* ── Confidence ── */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <SectionLabel style={{ marginBottom: 0 }}>Confidence Threshold</SectionLabel>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--teal-600)',
            background: 'var(--teal-50)',
            padding: '2px 8px',
            borderRadius: 6,
          }}>
            {confPercent}%
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={95}
          step={5}
          value={confPercent}
          onChange={e => onConfidenceChange(Number(e.target.value) / 100)}
          style={{ width: '100%' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>0.10</span>
          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>0.95</span>
        </div>
      </div>

      {/* ── Info Panel ── */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{
          padding: '10px 12px',
          background: 'var(--slate-50)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Model aktif
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(selectedModel === 'rtdetr' || selectedModel === 'both') && (
              <span className="badge badge-teal">RT-DETR</span>
            )}
            {(selectedModel === 'yolov8' || selectedModel === 'both') && (
              <span className="badge badge-blue">YOLOv8</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Spacer ── */}
      <div style={{ flex: 1 }} />

      {/* ── Detect Button ── */}
      <div style={{ padding: '16px' }}>
        <button
          className="btn btn-primary"
          onClick={onDetect}
          disabled={!hasFile || isLoading}
          style={{
            width: '100%',
            padding: '11px',
            fontSize: '14px',
            borderRadius: 'var(--radius-md)',
            justifyContent: 'center',
            gap: 8,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {isLoading ? (
            <>
              <SpinnerIcon />
              Mendeteksi...
            </>
          ) : (
            <>
              <ScanIcon />
              Deteksi
            </>
          )}
        </button>

        {!hasFile && (
          <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 8 }}>
            Upload gambar X-Ray terlebih dahulu
          </p>
        )}
      </div>
    </aside>
  )
}

/* ─── Sub-components ─────────────────────────────────────── */
function SectionLabel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      fontSize: '10px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      color: 'var(--color-text-muted)',
      marginBottom: 8,
      ...style,
    }}>
      {children}
    </div>
  )
}

function StatusBadge({ color, label, connected }: { color: string; label: string; connected?: boolean }) {
  const colorMap: Record<string, { bg: string; text: string; dot: string }> = {
    teal:    { bg: 'var(--teal-50)',   text: 'var(--teal-600)',   dot: 'var(--teal-400)' },
    blue:    { bg: 'var(--blue-50)',   text: 'var(--blue-600)',   dot: 'var(--blue-400)' },
    neutral: { bg: 'var(--slate-100)', text: 'var(--slate-600)',  dot: 'var(--slate-400)' },
  }
  const c = colorMap[color] || colorMap.neutral

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      fontSize: '10px',
      fontWeight: 500,
      padding: '3px 7px',
      borderRadius: 99,
      background: c.bg,
      color: c.text,
    }}>
      {connected !== undefined && (
        <span style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: connected ? c.dot : 'var(--slate-400)',
          animation: connected ? 'pulse-ring 2s infinite' : 'none',
          flexShrink: 0,
        }} />
      )}
      {label}
    </span>
  )
}

function ModelButton({
  model, isActive, onClick,
}: {
  model: typeof MODELS[0]
  isActive: boolean
  onClick: () => void
}) {
  const badgeColors: Record<string, { border: string; bg: string; dot: string; text: string }> = {
    teal:    { border: 'rgba(29,158,117,0.4)',  bg: 'var(--teal-50)',   dot: 'var(--teal-400)',  text: 'var(--teal-600)' },
    blue:    { border: 'rgba(37,99,235,0.3)',   bg: 'var(--blue-50)',   dot: 'var(--blue-400)',  text: 'var(--blue-600)' },
    neutral: { border: 'rgba(100,116,139,0.3)', bg: 'var(--slate-100)', dot: 'var(--slate-400)', text: 'var(--slate-600)' },
  }
  const c = badgeColors[model.badge] || badgeColors.neutral

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        padding: '8px 10px',
        borderRadius: 'var(--radius-md)',
        border: isActive ? `1.5px solid ${c.border}` : '1px solid var(--color-border)',
        background: isActive ? c.bg : 'transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        textAlign: 'left',
        transition: 'all var(--transition-fast)',
      }}
      onMouseEnter={e => {
        if (!isActive) e.currentTarget.style.background = 'var(--slate-50)'
      }}
      onMouseLeave={e => {
        if (!isActive) e.currentTarget.style.background = 'transparent'
      }}
    >
      {/* Radio dot */}
      <div style={{
        width: 14,
        height: 14,
        borderRadius: '50%',
        border: isActive ? `4px solid ${c.dot}` : '1.5px solid var(--slate-300)',
        background: isActive ? 'white' : 'transparent',
        flexShrink: 0,
        transition: 'all var(--transition-fast)',
        boxShadow: isActive ? `0 0 0 3px ${c.border}` : 'none',
      }} />
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 500,
          color: isActive ? c.text : 'var(--color-text-primary)',
          lineHeight: 1.2,
        }}>
          {model.name}
        </div>
        <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', lineHeight: 1.3, marginTop: 1 }}>
          {model.desc}
        </div>
      </div>
    </button>
  )
}

/* ─── Icons ──────────────────────────────────────────────── */
function LungsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="var(--teal-400)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6v6"/>
      <path d="M12 6C8 6 4 8 4 13v4a2 2 0 002 2c1.5 0 3-1 4-2.5V13"/>
      <path d="M12 6c4 0 8 2 8 7v4a2 2 0 01-2 2c-1.5 0-3-1-4-2.5V13"/>
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16"/>
      <line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="var(--teal-400)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function ScanIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V5a2 2 0 012-2h2"/>
      <path d="M17 3h2a2 2 0 012 2v2"/>
      <path d="M21 17v2a2 2 0 01-2 2h-2"/>
      <path d="M7 21H5a2 2 0 01-2-2v-2"/>
      <line x1="7" y1="12" x2="17" y2="12"/>
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      style={{ animation: 'spin 0.8s linear infinite' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M21 12a9 9 0 11-6.219-8.56"/>
    </svg>
  )
}
