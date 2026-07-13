'use client'

import { useState, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import UploadZone from './components/UploadZone'
import ResultViewer from './components/ResultViewer'
import CompareView from './components/CompareView'
import MetricCards from './components/MetricCards'
import DiagnosisBanner from './components/DiagnosisBanner'

/* ─── Types ───────────────────────────────────────────────── */
export type ModelOption = 'rtdetr' | 'yolov8' | 'both'

export interface Detection {
  label: string
  confidence: number
  bbox: [number, number, number, number] // [x1, y1, x2, y2] normalized
}

export interface ModelResult {
  model: 'RT-DETR' | 'YOLOv8'
  diagnosis: 'TERINDIKASI TBC' | 'NORMAL'
  detections: Detection[]
  image_base64: string
  summary: {
    total: number
    tbc: number
    normal: number
    avg_confidence: number
    max_confidence: number
  }
}

export interface DetectionResult {
  rtdetr?: ModelResult
  yolov8?: ModelResult
  processing_time_ms?: number
}

/* ─── Page ────────────────────────────────────────────────── */
export default function Home() {
  const [selectedModel, setSelectedModel] = useState<ModelOption>('both')
  const [confidence, setConfidence]       = useState(0.5)
  const [uploadedFile, setUploadedFile]   = useState<File | null>(null)
  const [previewUrl, setPreviewUrl]       = useState<string | null>(null)
  const [result, setResult]               = useState<DetectionResult | null>(null)
  const [isLoading, setIsLoading]         = useState(false)
  const [error, setError]                 = useState<string | null>(null)

  /* Upload handler */
  const handleFileSelect = useCallback((file: File) => {
    setUploadedFile(file)
    setResult(null)
    setError(null)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }, [])

  /* Reset */
  const handleReset = useCallback(() => {
    setUploadedFile(null)
    setPreviewUrl(null)
    setResult(null)
    setError(null)
  }, [])

  /* Detect */
  const handleDetect = useCallback(async () => {
    if (!uploadedFile) return
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('image', uploadedFile)
      formData.append('model', selectedModel)
      formData.append('conf', confidence.toString())

      const res = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.detail || `Server error: ${res.status}`)
      }

      const data: DetectionResult = await res.json()
      setResult(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan tidak diketahui'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [uploadedFile, selectedModel, confidence])

  /* Download result */
  const handleDownload = useCallback(() => {
    if (!result) return
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `tbc-detection-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [result])

  /* Derived state */
  const hasTBC = result
    ? (result.rtdetr?.diagnosis === 'TERINDIKASI TBC') ||
      (result.yolov8?.diagnosis === 'TERINDIKASI TBC')
    : null

  const activeResults: ModelResult[] = [
    ...(result?.rtdetr ? [result.rtdetr] : []),
    ...(result?.yolov8 ? [result.yolov8] : []),
  ]

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--color-bg)',
    }}>

      {/* ── Sidebar ── */}
      <Sidebar
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        confidence={confidence}
        onConfidenceChange={setConfidence}
        onFileSelect={handleFileSelect}
        onDetect={handleDetect}
        hasFile={!!uploadedFile}
        isLoading={isLoading}
        fileName={uploadedFile?.name}
      />

      {/* ── Main Content ── */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Topbar */}
        <header style={{
          height: 'var(--topbar-height)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h3 style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
              {result ? 'Hasil Deteksi' : 'Upload X-Ray'}
            </h3>
            {result?.processing_time_ms && (
              <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
                {result.processing_time_ms}ms
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {result && (
              <button
                className="btn btn-secondary"
                onClick={handleDownload}
                title="Download hasil JSON"
              >
                <DownloadIcon />
                Download
              </button>
            )}
            {(uploadedFile || result) && (
              <button
                className="btn btn-ghost"
                onClick={handleReset}
                title="Reset semua"
              >
                <ResetIcon />
                Reset
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Body */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}>

          {/* Error */}
          {error && (
            <div className="animate-fade-in" style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--red-50)',
              border: '1px solid var(--red-100)',
              color: 'var(--red-600)',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <AlertIcon />
              <span><strong>Error:</strong> {error}</span>
            </div>
          )}

          {/* Upload Zone — tampil selama belum ada hasil */}
          {!result && (
            <UploadZone
              onFileSelect={handleFileSelect}
              previewUrl={previewUrl}
              fileName={uploadedFile?.name}
              isLoading={isLoading}
            />
          )}

          {/* Diagnosis Banner */}
          {result && hasTBC !== null && (
            <DiagnosisBanner
              hasTBC={hasTBC}
              results={activeResults}
            />
          )}

          {/* Compare View (mode both) atau single result */}
          {result && (
            <>
              {selectedModel === 'both' && result.rtdetr && result.yolov8 ? (
                <CompareView
                  rtdetr={result.rtdetr}
                  yolov8={result.yolov8}
                />
              ) : (
                <ResultViewer
                  result={activeResults[0]}
                />
              )}

              {/* Metric Cards */}
              <MetricCards results={activeResults} />
            </>
          )}

          {/* Empty state */}
          {!uploadedFile && !result && !error && (
            <EmptyState />
          )}
        </div>
      </main>
    </div>
  )
}

/* ─── Empty State ─────────────────────────────────────────── */
function EmptyState() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      textAlign: 'center',
      gap: 16,
    }}>
      <div style={{
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: 'var(--teal-50)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
      }}>
        <LungsIcon />
      </div>
      <h2 style={{ fontSize: '1.125rem', color: 'var(--color-text-primary)' }}>
        Siap Mendeteksi
      </h2>
      <p style={{ maxWidth: 320, fontSize: '13px', lineHeight: 1.7 }}>
        Upload gambar X-Ray Thorax dari sidebar kiri, pilih model, lalu klik tombol{' '}
        <strong style={{ color: 'var(--color-accent)' }}>Deteksi</strong> untuk melihat hasil.
      </p>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <span className="badge badge-teal">RT-DETR</span>
        <span className="badge badge-blue">YOLOv8</span>
        <span className="badge badge-neutral">GPU Accelerated</span>
      </div>
    </div>
  )
}

/* ─── Inline Icons ────────────────────────────────────────── */
function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  )
}

function ResetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"/>
      <path d="M3.51 15a9 9 0 1 0 .49-3.4"/>
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  )
}

function LungsIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
      stroke="var(--teal-400)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6v6"/>
      <path d="M12 6C8 6 4 8 4 13v4a2 2 0 002 2c1.5 0 3-1 4-2.5V13"/>
      <path d="M12 6c4 0 8 2 8 7v4a2 2 0 01-2 2c-1.5 0-3-1-4-2.5V13"/>
    </svg>
  )
}