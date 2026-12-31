import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  type AssetStatus,
  checkPdfAvailability,
  getCachedPdfStatus,
} from '@/components/certifications/pdfAvailability'
import { isPdfCertificate } from '@/components/certifications/pdfRenderer'
import type { CertificateEntry } from '@/data/certifications'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const PdfModalViewer = lazy(() =>
  import('@/components/certifications/PdfModalViewer').then((module) => ({
    default: module.PdfModalViewer,
  })),
)

interface CertificateViewerModalProps {
  certificate: CertificateEntry
  onClose: () => void
}

export function CertificateViewerModal({
  certificate,
  onClose,
}: CertificateViewerModalProps) {
  const isPdf = isPdfCertificate(certificate)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()
  const [imageError, setImageError] = useState(false)
  const [pdfStatus, setPdfStatus] = useState<AssetStatus>(() => {
    if (!isPdf) return 'available'
    return getCachedPdfStatus(certificate.assetPath) ?? 'checking'
  })

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    if (!isPdf) return
    if (getCachedPdfStatus(certificate.assetPath)) return

    const controller = new AbortController()
    checkPdfAvailability(certificate.assetPath, controller.signal).then((status) => {
      if (!controller.signal.aborted && status !== 'checking') {
        setPdfStatus(status)
      }
    })

    return () => controller.abort()
  }, [certificate.assetPath, isPdf])

  const isMissing = isPdf ? pdfStatus === 'missing' : imageError
  const isAvailable = isPdf ? pdfStatus === 'available' : !imageError

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-viewer-title"
      data-lenis-prevent
      className={`fixed inset-0 z-50 flex items-center justify-center bg-void/82 p-3 backdrop-blur-md sm:p-6 ${
        reducedMotion ? '' : 'transition-opacity duration-200'
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="surface-glass flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-md border-starlight/22 bg-graphite/95 shadow-[0_36px_96px_rgba(0,0,0,0.72)]">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-starlight/12 px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="tech-label text-starlight/75">
                {certificate.index} / {certificate.achievement ?? certificate.type ?? 'Credential'}
              </span>
              {certificate.achievement && (
                <span className="inline-flex items-center rounded-[2px] border border-starlight/30 bg-starlight/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-starlight">
                  {certificate.achievement}
                </span>
              )}
            </div>
            <h2
              id="certificate-viewer-title"
              className="mt-1.5 font-display text-lg font-medium leading-snug tracking-[-0.02em] text-frost-white sm:text-xl"
            >
              {certificate.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] text-silver-grey">
              {certificate.issuer}
              {certificate.date ? ` · ${certificate.date}` : ''}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate viewer"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-sm border border-starlight/18 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-silver-grey transition-colors hover:border-frost-white hover:text-frost-white sm:min-h-[38px]"
          >
            Close
          </button>
        </div>

        {/* Viewer Surface */}
        <div
          data-lenis-prevent
          className={`relative flex min-h-0 flex-1 bg-void/70 p-3 sm:p-5 ${
            isPdf && isAvailable
              ? 'flex-col overflow-hidden'
              : 'min-h-[320px] items-center justify-center overflow-auto sm:min-h-[440px]'
          }`}
        >
          {isMissing ? (
            <div className="flex max-w-md flex-col items-center rounded-md border border-dashed border-starlight/22 bg-midnight/40 px-6 py-10 text-center">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-starlight/60"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M12 11v4" />
                <path d="M12 18h.01" />
              </svg>
              <p className="mt-4 font-display text-base font-medium text-frost-white">
                Certificate file not found
              </p>
              <p className="mt-2 text-xs leading-relaxed text-silver-grey">
                Place the original{' '}
                {isPdf ? 'PDF document' : 'image file'}{' '}
                at the path below to preview and download it here.
              </p>
              <code className="mt-3 rounded-[3px] border border-starlight/16 bg-void/80 px-2.5 py-1 font-mono text-[11px] text-starlight/90 break-all">
                public{decodeURI(certificate.assetPath)}
              </code>
            </div>
          ) : isPdf ? (
            pdfStatus === 'checking' ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-silver-grey">
                Loading document…
              </p>
            ) : (
              <Suspense
                fallback={
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-silver-grey">
                    Initializing PDF viewer…
                  </p>
                }
              >
                <PdfModalViewer
                  assetPath={certificate.assetPath}
                  alt={certificate.alt}
                />
              </Suspense>
            )
          ) : (
            <img
              src={certificate.assetPath}
              alt={certificate.alt}
              onError={() => setImageError(true)}
              className="max-h-[68svh] w-auto max-w-full rounded-sm border border-starlight/12 object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
            />
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-starlight/12 px-5 py-3.5 sm:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-silver-grey/75">
            {isPdf ? 'PDF Document' : 'Image Asset'}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAvailable ? (
              <>
                <a
                  href={certificate.assetPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-sm border border-starlight/24 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white sm:min-h-[38px]"
                >
                  Open in Tab
                </a>
                <a
                  href={certificate.assetPath}
                  download={certificate.downloadFilename}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-sm border border-frost-white bg-frost-white px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-void transition-colors hover:bg-starlight sm:min-h-[38px]"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M12 15V3" />
                  </svg>
                  <span>Download</span>
                </a>
              </>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/65">
                {pdfStatus === 'checking' ? 'Checking file…' : 'Asset unavailable'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
