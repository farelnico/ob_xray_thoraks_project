'use client'

import { useRef, useEffect, useState } from 'react'
import type { ModelResult, Detection } from '../page'

interface ResultViewerProps {
  result: ModelResult
}

const LABEL_COLORS: Record<string, { stroke: string; fill: string; text: string }> = {
  tbc:     { stroke: '#F97316', fill: 'rgba(249,115,22,0.12)',  text: '#EA580C' },
  normal:  { stroke: '#22C55E', fill: 'rgba(34,197,94,0.10)',   text: '#16A34A' },
  default: { stroke: '#1D9E75', fill: 'rgba(29,158,117,0.10)',  text: '#0F6E56' },
}

function getColor(label: string) {
  const l = label.toLowerCase()
  if (l.includes('tbc') || l.includes('tb') || l.includes('positif')) return LABEL_COLORS.tbc
  if (l.includes('normal') || l.includes('sehat'))                      return LABEL_COLORS.normal
  return LABEL_COLORS.default
}

export default function ResultViewer({ result }: ResultViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef    = useRef<HTMLImageElement | null>(null)
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 })
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const isTBC = result.diagnosis === 'TERINDIKASI TBC'

  /* Draw bounding boxes on canvas */
  useEffect(() => {
    if (!result.image_base64 || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      canvas.width  = img.naturalWidth
      canvas.height = img.naturalHeight
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight })
      drawAll(ctx, img, result.detections, hoveredIdx)
    }
    img.src = `data:image/jpeg;base64,${result.image_base64}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.image_base64, result.detections])

  /* Redraw on hover */
  useEffect(() => {
    if (!canvasRef.current || !imgRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return
    drawAll(ctx, imgRef.current, result.detections, hoveredIdx)
  }, [hoveredIdx, result.detections])

  return (
    <div className="card animate-fade-in" style={{ overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ModelBadge model={result.model} />
          <span style={{ fontSize: '13px', fontWeight: 500 }}>Hasil Deteksi</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span className={`badge ${isTBC ? 'badge-red' : 'badge-teal'}`}
            style={{ fontWeight: 600 }}>
            {isTBC ? '⚠ TBC' : '✓ Normal'}
          </span>
          <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
            {result.detections.length} objek
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div style={{
        background: '#0d1117',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        minHeight: 300,
      }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <canvas
            ref={canvasRef}
            style={{
              maxWidth: '100%',
              maxHeight: 420,
              display: 'block',
              borderRadius: 6,
            }}
          />
          {imgSize.w === 0 && (
            <div className="skeleton" style={{ width: 480, height: 360, borderRadius: 6 }} />
          )}
        </div>
      </div>

      {/* Detection List */}
      {result.detections.length > 0 && (
        <div style={{ borderTop: '1px solid var(--color-border)' }}>
          <div style={{
            padding: '10px 16px 6px',
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--color-text-muted)',
          }}>
            Daftar Deteksi
          </div>
          <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {result.detections.map((det, i) => {
              const c = getColor(det.label)
              return (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: hoveredIdx === i ? 'var(--slate-50)' : 'transparent',
                    border: `1px solid ${hoveredIdx === i ? 'var(--color-border)' : 'transparent'}`,
                    cursor: 'default',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    background: c.stroke,
                    flexShrink: 0,
                  }} />
                  <span style={{ fontSize: '12px', fontWeight: 500, color: c.text, flex: 1 }}>
                    {det.label}
                  </span>
                  <ConfidenceBar value={det.confidence} color={c.stroke} />
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    minWidth: 42,
                    textAlign: 'right',
                  }}>
                    {(det.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Canvas drawing ─────────────────────────────────────── */
function drawAll(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  detections: Detection[],
  hoveredIdx: number | null,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.drawImage(img, 0, 0)

  const W = ctx.canvas.width
  const H = ctx.canvas.height

  detections.forEach((det, i) => {
    const c = getColor(det.label)
    const [x1n, y1n, x2n, y2n] = det.bbox
    const x1 = x1n * W, y1 = y1n * H
    const bw  = (x2n - x1n) * W
    const bh  = (y2n - y1n) * H
    const isHovered = hoveredIdx === i

    /* Fill */
    ctx.fillStyle = isHovered
      ? c.fill.replace('0.10', '0.22').replace('0.12', '0.25')
      : c.fill
    ctx.fillRect(x1, y1, bw, bh)

    /* Border */
    ctx.strokeStyle = c.stroke
    ctx.lineWidth   = isHovered ? 2.5 : 1.5
    ctx.setLineDash(isHovered ? [] : [])
    ctx.strokeRect(x1, y1, bw, bh)

    /* Corner marks */
    const cs = 8
    ctx.lineWidth = 2
    ctx.strokeStyle = c.stroke
    ;[[x1, y1, 1, 1], [x1+bw, y1, -1, 1], [x1, y1+bh, 1, -1], [x1+bw, y1+bh, -1, -1]]
      .forEach(([px, py, dx, dy]) => {
        ctx.beginPath()
        ctx.moveTo(px + (dx as number)*cs, py as number)
        ctx.lineTo(px as number, py as number)
        ctx.lineTo(px as number, (py as number) + (dy as number)*cs)
        ctx.stroke()
      })

    /* Label */
    const label = `${det.label} ${(det.confidence * 100).toFixed(1)}%`
    const fontSize = Math.max(10, Math.min(13, W * 0.018))
    ctx.font = `500 ${fontSize}px DM Sans, sans-serif`
    const tw = ctx.measureText(label).width
    const lh = fontSize + 8
    const lx = x1
    const ly = y1 - lh < 0 ? y1 : y1 - lh

    ctx.fillStyle = c.stroke
    ctx.beginPath()
    ctx.roundRect?.(lx, ly, tw + 12, lh, [3, 3, 3, 0]) ?? ctx.fillRect(lx, ly, tw + 12, lh)
    ctx.fill()

    ctx.fillStyle = '#fff'
    ctx.fillText(label, lx + 6, ly + fontSize + 1)
  })
}

/* ─── Sub-components ─────────────────────────────────────── */
function ModelBadge({ model }: { model: string }) {
  const isRTDETR = model === 'RT-DETR'
  return (
    <span className={`badge ${isRTDETR ? 'badge-teal' : 'badge-blue'}`}
      style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
      {model}
    </span>
  )
}

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{
      width: 72,
      height: 4,
      background: 'var(--slate-200)',
      borderRadius: 99,
      overflow: 'hidden',
    }}>
      <div style={{
        width: `${value * 100}%`,
        height: '100%',
        background: color,
        borderRadius: 99,
        transition: 'width var(--transition-base)',
      }} />
    </div>
  )
}
