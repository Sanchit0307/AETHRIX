import type { RenderTask } from 'pdfjs-dist'
import { useEffect, useRef, useState } from 'react'
import { loadPdfDocument } from '@/components/certifications/pdfRenderer'

interface PdfThumbnailProps {
  assetPath: string
  alt: string
  maxWidth?: number
  onUnavailable?: () => void
  className?: string
}

/**
 * Lazy-loaded first-page PDF thumbnail renderer using PDF.js + <canvas>.
 * - Only initializes when scrolled near/into the viewport (IntersectionObserver).
 * - Renders ONLY page 1, preserving the PDF's exact aspect ratio.
 * - Uses <canvas> directly so no `data:` URL is needed under strict `img-src 'self'` CSP.
 */
export function PdfThumbnail({
  assetPath,
  alt,
  maxWidth = 760,
  onUnavailable,
  className = '',
}: PdfThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onUnavailableRef = useRef(onUnavailable)
  const [inView, setInView] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')

  useEffect(() => {
    onUnavailableRef.current = onUnavailable
  }, [onUnavailable])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setInView(true))
      return () => window.cancelAnimationFrame(raf)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '220px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView) return
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let renderTask: RenderTask | null = null

    const renderFirstPage = async () => {
      setStatus('loading')
      try {
        const pdfDoc = await loadPdfDocument(assetPath)
        if (cancelled) return

        const page = await pdfDoc.getPage(1)
        if (cancelled) return

        const baseViewport = page.getViewport({ scale: 1 })
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const targetCssWidth = Math.max(240, maxWidth)
        const cssScale = targetCssWidth / baseViewport.width
        const renderViewport = page.getViewport({ scale: cssScale * dpr })

        canvas.width = Math.ceil(renderViewport.width)
        canvas.height = Math.ceil(renderViewport.height)

        const context = canvas.getContext('2d')
        if (!context) {
          throw new Error('Canvas 2D context unavailable')
        }

        context.fillStyle = '#FFFFFF'
        context.fillRect(0, 0, canvas.width, canvas.height)

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport: renderViewport,
        })

        await renderTask.promise
        if (!cancelled) {
          setStatus('ready')
        }
      } catch {
        if (!cancelled) {
          setStatus('error')
          onUnavailableRef.current?.()
        }
      }
    }

    renderFirstPage()

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [assetPath, inView, maxWidth])

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-void/75 p-3 sm:p-4 ${className}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className={`max-h-full max-w-full rounded-[2px] shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] ${
          status === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: 'auto', height: 'auto' }}
      />

      {status !== 'ready' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          {status === 'error' ? (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-starlight/75">
                Preview Unavailable
              </p>
              <p className="mt-1 font-mono text-[10px] text-silver-grey/65">
                Open or download original PDF
              </p>
            </>
          ) : (
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-silver-grey/75">
              Loading preview…
            </p>
          )}
        </div>
      )}
    </div>
  )
}
