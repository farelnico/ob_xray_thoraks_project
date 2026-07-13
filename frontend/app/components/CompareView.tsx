'use client'

import { useRef, useEffect } from 'react'
import type { ModelResult, Detection } from '../page'

interface CompareViewProps {
  rtdetr: ModelResult
  yolov8: ModelResult
}

export default function CompareView({ rtdetr, yolov8 }: CompareViewProps) {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
          Perbandingan Model
        </h3>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span className="badge badge-teal" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>RT-DETR</span>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>vs</span>
          <span className="badge badge-blue" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>YOLOv8</span>
        </div>
      </div>

      {/* Side-by-side cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <ModelResultCard result={rtdetr} />
        <ModelResultCard result={yolov8} />
      </div>

      {/* Comparison Table */}
      <ComparisonTable rtdetr={rtdetr} yolov8={yolov8} />
    </div>
  )
}

/* ─── Single model card ──────────────────────────────────── */
function ModelResultCard({ result }: { result: ModelResult }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isTBC     = result.diagnosis === 'TERINDIKASI TBC'
  const isRTDETR  = result.model === 'RT-DETR'

  useEffect(() => {
    if (!result.image_base64 || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width  = img.naturalWidth
      canvas.height = img.naturalHeight
      ctx.drawImage(img, 0, 0)
      drawBBoxes(ctx, img, result.detections, isRTDETR ? '#1D9E75' : '#2563EB')
    }
    img.src = `data:image/jpeg;base64,${result.image_base64}`
  }, [result.image_base64, result.detections, isRTDETR])

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Card header */}
      <div style={{
        padding: '10px 14px',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: isRTDETR ? 'var(--teal-50)' : 'var(--blue-50)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: isRTDETR ? 'var(--teal-400)' : 'var(--blue-600)',
          }} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            fontWeight: 500,
            color: isRTDETR ? 'var(--teal-600)' : 'var(--blue-600)',
          }}>
            {result.model}
          </span>
        </div>
        <span className={`badge ${isTBC ? 'badge-red' : 'badge-teal'}`} style={{ fontSize: '10px' }}>
          {isTBC ? '⚠ TBC' : '✓ Normal'}
        </span>
      </div>

      {/* Image */}
      <div style={{
        background: '#0d1117',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
        minHeight: 180,
      }}>
        {result.image_base64 ? (
          <canvas
            ref={canvasRef}
            style={{ maxWidth: '100%', maxHeight: 280, display: 'block', borderRadius: 4 }}
          />
        ) : (
          <div className="skeleton" style={{ width: '100%', height: 200, borderRadius: 4 }} />
        )}
      </div>

      {/* Stats row */}
      <div style={{
        padding: '10px 14px',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8,
        borderTop: '1px solid var(--color-border)',
      }}>
        <Stat label="Deteksi" value={String(result.summary.total)} />
        <Stat label="TBC"     value={String(result.summary.tbc)} accent={result.summary.tbc > 0 ? 'red' : undefined} />
        <Stat label="Max Conf" value={`${(result.summary.max_confidence * 100).toFixed(1)}%`} accent="teal" />
      </div>

      {/* Detection labels */}
      {result.detections.length > 0 && (
        <div style={{
          padding: '8px 14px 10px',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 4,
        }}>
          {result.detections.map((d, i) => {
            const isTBCDet = d.label.toLowerCase().includes('tbc') || d.label.toLowerCase().includes('tb')
            return (
              <span key={i} style={{
                fontSize: '10px',
                fontWeight: 500,
                padding: '2px 7px',
                borderRadius: 99,
                background: isTBCDet ? '#FFEDD5' : '#F0FDF4',
                color: isTBCDet ? '#9A3412' : '#14532D',
                border: `1px solid ${isTBCDet ? '#FED7AA' : '#BBF7D0'}`,
                fontFamily: 'var(--font-mono)',
              }}>
                {d.label} {(d.confidence * 100).toFixed(0)}%
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ─── Comparison table ───────────────────────────────────── */
function ComparisonTable({ rtdetr, yolov8 }: { rtdetr: ModelResult; yolov8: ModelResult }) {
  const rows = [
    { label: 'Diagnosis',       a: rtdetr.diagnosis,                                   b: yolov8.diagnosis,                                   isText: true },
    { label: 'Total Deteksi',   a: String(rtdetr.summary.total),                       b: String(yolov8.summary.total) },
    { label: 'TBC',             a: String(rtdetr.summary.tbc),                         b: String(yolov8.summary.tbc) },
    { label: 'Normal',          a: String(rtdetr.summary.normal),                      b: String(yolov8.summary.normal) },
    { label: 'Max Confidence',  a: `${(rtdetr.summary.max_confidence*100).toFixed(1)}%`, b: `${(yolov8.summary.max_confidence*100).toFixed(1)}%` },
    { label: 'Avg Confidence',  a: `${(rtdetr.summary.avg_confidence*100).toFixed(1)}%`, b: `${(yolov8.summary.avg_confidence*100).toFixed(1)}%` },
  ]

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
          Tabel Perbandingan
        </span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'var(--slate-50)' }}>
            <th style={thStyle}>Metrik</th>
            <th style={{ ...thStyle, color: 'var(--teal-600)' }}>RT-DETR</th>
            <th style={{ ...thStyle, color: 'var(--blue-600)' }}>YOLOv8</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--slate-50)' }}>
              <td style={tdStyle}>{row.label}</td>
              <td style={{ ...tdStyle, fontFamily: row.isText ? 'inherit' : 'var(--font-mono)', fontWeight: 500 }}>
                {row.isText
                  ? <DiagnosisCell val={row.a} />
                  : row.a
                }
              </td>
              <td style={{ ...tdStyle, fontFamily: row.isText ? 'inherit' : 'var(--font-mono)', fontWeight: 500 }}>
                {row.isText
                  ? <DiagnosisCell val={row.b} />
                  : row.b
                }
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DiagnosisCell({ val }: { val: string }) {
  const isTBC = val === 'TERINDIKASI TBC'
  return (
    <span className={`badge ${isTBC ? 'badge-red' : 'badge-teal'}`} style={{ fontSize: '10px' }}>
      {isTBC ? 'TBC' : 'Normal'}
    </span>
  )
}

const thStyle: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: '11px',
  fontWeight: 600,
  textAlign: 'left',
  color: 'var(--color-text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  borderBottom: '1px solid var(--color-border)',
}

const tdStyle: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: '12px',
  color: 'var(--color-text-primary)',
  borderBottom: '1px solid var(--color-border)',
}

/* ─── Stat Cell ──────────────────────────────────────────── */
function Stat({ label, value, accent }: { label: string; value: string; accent?: 'teal' | 'red' }) {
  const color = accent === 'teal' ? 'var(--teal-600)'
              : accent === 'red'  ? '#DC2626'
              : 'var(--color-text-primary)'
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '15px', fontWeight: 600, color, fontFamily: 'var(--font-mono)' }}>
        {value}
      </div>
      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: 1 }}>
        {label}
      </div>
    </div>
  )
}

/* ─── Canvas drawing ─────────────────────────────────────── */
function drawBBoxes(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  detections: Detection[],
  strokeColor: string,
) {
  const W = img.naturalWidth
  const H = img.naturalHeight

  detections.forEach(det => {
    const isTBCDet = det.label.toLowerCase().includes('tbc') || det.label.toLowerCase().includes('tb')
    const color = isTBCDet ? '#F97316' : strokeColor

    const [x1n, y1n, x2n, y2n] = det.bbox
    const x1 = x1n * W, y1 = y1n * H
    const bw = (x2n - x1n) * W
    const bh = (y2n - y1n) * H

    ctx.fillStyle   = isTBCDet ? 'rgba(249,115,22,0.12)' : 'rgba(29,158,117,0.10)'
    ctx.strokeStyle = color
    ctx.lineWidth   = 1.5
    ctx.fillRect(x1, y1, bw, bh)
    ctx.strokeRect(x1, y1, bw, bh)

    /* Label */
    const label = `${det.label} ${(det.confidence*100).toFixed(0)}%`
    const fs    = Math.max(9, Math.min(12, W * 0.016))
    ctx.font    = `500 ${fs}px DM Sans, sans-serif`
    const tw    = ctx.measureText(label).width
    const lh    = fs + 7
    const ly    = y1 - lh < 0 ? y1 : y1 - lh

    ctx.fillStyle = color
    ctx.fillRect(x1, ly, tw + 10, lh)
    ctx.fillStyle = '#fff'
    ctx.fillText(label, x1 + 5, ly + fs + 1)
  })
}
