import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { useCallback, useEffect, useRef, useState } from 'react'
import { loadPdfDocument } from '@/components/certifications/pdfRenderer'

interface PdfModalViewerProps {
  assetPath: string
  alt: string
}

const MIN_ZOOM = 0.6
const MAX_ZOOM = 2.5
const ZOOM_STEP = 0.25

/**
 * Interactive PDF.js modal viewer with page navigation and zoom controls.
 * Preserves aspect ratio, adapts initial fit scale to desktop/mobile viewports,
 * and falls back gracefully with an Open in Tab link if rendering fails.
 */
export function PdfModalViewer({ assetPath, alt }: PdfModalViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [numPages, setNumPages] = useState(0)
  const [pageNumber, setPageNumber] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [fitScale, setFitScale] = useState(1)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  // Load PDF document once per modal open (reuses cached document from thumbnail).
  useEffect(() => {
    let active = true
    loadPdfDocument(assetPath)
      .then((doc) => {
        if (!active) return
        setPdfDoc(doc)
        setNumPages(doc.numPages)
        setPageNumber(1)
        setStatus('ready')
      })
      .catch(() => {
        if (!active) return
        setStatus('error')
      })

    return () => {
      active = false
    }
  }, [assetPath])

  const computeFitScale = useCallback(async (doc: PDFDocumentProxy, pageNum: number) => {
    const container = scrollContainerRef.current
    if (!container) return 1
    const page = await doc.getPage(pageNum)
    const viewport = page.getViewport({ scale: 1 })
    const availableW = Math.max(240, container.clientWidth - 32)
    const availableH = Math.max(260, container.clientHeight - 32)
    const scaleW = availableW / viewport.width
    const scaleH = availableH / viewport.height
    return Math.min(scaleW, scaleH, 1.8)
  }, [])

  // Recalculate fit scale when document loads or container resizes.
  useEffect(() => {
    if (!pdfDoc) return
    let cancelled = false

    const updateFit = () => {
      computeFitScale(pdfDoc, pageNumber)
        .then((next) => {
          if (!cancelled && Number.isFinite(next) && next > 0) {
            setFitScale(next)
          }
        })
        .catch(() => {})
    }

    updateFit()
    window.addEventListener('resize', updateFit, { passive: true })
    return () => {
      cancelled = true
      window.removeEventListener('resize', updateFit)
    }
  }, [computeFitScale, pageNumber, pdfDoc])

  // Render active page to canvas at HiDPI crispness.
  useEffect(() => {
    if (!pdfDoc || status !== 'ready') return
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let renderTask: RenderTask | null = null

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber)
        if (cancelled) return

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const cssScale = fitScale * zoom
        const cssViewport = page.getViewport({ scale: cssScale })
        const renderViewport = page.getViewport({ scale: cssScale * dpr })

        canvas.width = Math.ceil(renderViewport.width)
        canvas.height = Math.ceil(renderViewport.height)
        canvas.style.width = `${Math.ceil(cssViewport.width)}px`
        canvas.style.height = `${Math.ceil(cssViewport.height)}px`

        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas 2D context unavailable')

        context.fillStyle = '#FFFFFF'
        context.fillRect(0, 0, canvas.width, canvas.height)

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport: renderViewport,
        })
        await renderTask.promise
      } catch (error) {
        if (cancelled) return
        // Ignore expected cancellations triggered by rapid zoom/page clicks.
        if ((error as { name?: string })?.name === 'RenderingCancelledException') {
          return
        }
        setStatus('error')
      }
    }

    renderPage()

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [fitScale, pageNumber, pdfDoc, status, zoom])

  // Keyboard navigation for multi-page PDFs and zoom shortcuts.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && pageNumber > 1) {
        setPageNumber((p) => Math.max(1, p - 1))
      } else if (event.key === 'ArrowRight' && pageNumber < numPages) {
        setPageNumber((p) => Math.min(numPages, p + 1))
      } else if (event.key === '+' || event.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))
      } else if (event.key === '-') {
        setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))
      } else if (event.key === '0') {
        setZoom(1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [numPages, pageNumber])

  if (status === 'error') {
    return (
      <div className="flex max-w-md flex-col items-center rounded-md border border-dashed border-starlight/22 bg-midnight/40 px-6 py-10 text-center">
        <p className="font-display text-base font-medium text-frost-white">
          Unable to render embedded PDF
        </p>
        <p className="mt-2 text-xs leading-relaxed text-silver-grey">
          Your browser could not display this preview inline. Use Open in Tab or
          Download below to view the original certificate PDF.
        </p>
        <a
          href={assetPath}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-sm border border-starlight/35 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-frost-white transition-colors hover:border-frost-white"
        >
          Open Original PDF
        </a>
      </div>
    )
  }

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {/* Compact Toolbar: Page Navigation + Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-starlight/14 bg-midnight/65 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1 || numPages <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-sm border border-starlight/18 font-mono text-xs text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            ←
          </button>
          <span className="min-w-[5.2rem] text-center font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey tabular-nums">
            {numPages > 0 ? `${pageNumber} / ${numPages}` : '— / —'}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages || numPages <= 1}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label="Next page"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-sm border border-starlight/18 font-mono text-xs text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            →
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={zoom <= MIN_ZOOM}
            onClick={() =>
              setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))
            }
            aria-label="Zoom out"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-sm border border-starlight/18 font-mono text-sm text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom to fit"
            title="Reset zoom to fit"
            className="inline-flex min-h-[34px] min-w-[3.75rem] items-center justify-center rounded-sm border border-starlight/14 px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-frost-grey tabular-nums transition-colors hover:border-frost-white hover:text-frost-white"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            disabled={zoom >= MAX_ZOOM}
            onClick={() =>
              setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))
            }
            aria-label="Zoom in"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-sm border border-starlight/18 font-mono text-sm text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            +
          </button>
        </div>
      </div>

      {/* Scrollable Canvas Viewport */}
      <div
        ref={scrollContainerRef}
        data-lenis-prevent
        className="relative flex min-h-[280px] flex-1 items-start justify-center overflow-auto rounded-sm border border-starlight/12 bg-void/80 p-3 sm:min-h-[420px] sm:p-4"
      >
        {status === 'loading' ? (
          <p className="self-center font-mono text-[11px] uppercase tracking-[0.18em] text-silver-grey">
            Rendering document…
          </p>
        ) : (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`${alt} — page ${pageNumber} of ${numPages}`}
            className="m-auto block max-w-none rounded-[2px] shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
          />
        )}
      </div>
    </div>
  )
}
