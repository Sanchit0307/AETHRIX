import { useCallback, useEffect, useState } from 'react'
import { checkPdfAvailability } from '@/components/certifications/pdfAvailability'
import { isPdfCertificate } from '@/components/certifications/pdfRenderer'
import { PdfThumbnail } from '@/components/certifications/PdfThumbnail'
import type { CertificateEntry } from '@/data/certifications'

interface CertificateCardProps {
  certificate: CertificateEntry
  onView: (certificate: CertificateEntry, triggerEl: HTMLButtonElement | null) => void
}

export function CertificateCard({ certificate, onView }: CertificateCardProps) {
  const isPdf = isPdfCertificate(certificate)
  const [imageError, setImageError] = useState(false)
  const [pdfRenderFailed, setPdfRenderFailed] = useState(false)
  const [pdfAvailable, setPdfAvailable] = useState<boolean | null>(
    isPdf ? null : true,
  )

  useEffect(() => {
    if (!isPdf) return
    const controller = new AbortController()
    checkPdfAvailability(certificate.assetPath, controller.signal).then((status) => {
      if (!controller.signal.aborted && status !== 'checking') {
        setPdfAvailable(status === 'available')
      }
    })
    return () => controller.abort()
  }, [certificate.assetPath, isPdf])

  const handlePdfUnavailable = useCallback(() => {
    setPdfRenderFailed(true)
  }, [])

  const isFeatured = Boolean(certificate.featured)
  const isAvailable = isPdf ? pdfAvailable === true : !imageError

  return (
    <article
      data-cert-card
      className={`group surface-glass relative flex h-full flex-col overflow-hidden rounded-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
        isFeatured
          ? 'border-starlight/30 bg-midnight/70 shadow-[0_24px_70px_rgba(0,0,0,0.45)] hover:border-starlight/50 md:flex-row'
          : 'border-starlight/14 bg-graphite/55 hover:border-starlight/30'
      }`}
    >
      {/* Subtle top highlight line for featured first-place achievement */}
      {isFeatured && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-starlight/75 to-transparent"
        />
      )}

      {/* Preview Frame */}
      <div
        className={`relative overflow-hidden bg-void/70 ${
          isFeatured
            ? 'aspect-[16/11] w-full shrink-0 border-b border-starlight/12 md:aspect-[4/3] md:w-[46%] md:border-b-0 md:border-r lg:aspect-[16/11]'
            : 'aspect-[16/11] w-full border-b border-starlight/10'
        }`}
      >
        {!isPdf && !imageError ? (
          <img
            src={certificate.assetPath}
            alt={certificate.alt}
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
          />
        ) : isPdf && pdfAvailable !== false && !pdfRenderFailed ? (
          <PdfThumbnail
            assetPath={certificate.assetPath}
            alt={certificate.alt}
            maxWidth={isFeatured ? 900 : 640}
            onUnavailable={handlePdfUnavailable}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-starlight/20 bg-midnight/60 text-starlight/80 transition-colors duration-300 group-hover:border-starlight/40 group-hover:text-frost-white">
              {isPdf ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 15h6" />
                  <path d="M9 11h2" />
                </svg>
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              )}
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-starlight/80">
              {isPdf
                ? pdfAvailable === false
                  ? 'PDF Pending Upload'
                  : 'Preview Unavailable'
                : 'Preview Unavailable'}
            </p>
            <p className="mt-1.5 max-w-[16rem] truncate font-mono text-[10px] text-silver-grey/65">
              {certificate.downloadFilename}
            </p>
          </div>
        )}

        {certificate.achievement && (
          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-[2px] border border-starlight/40 bg-void/85 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-frost-white backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-starlight"
            />
            {certificate.achievement}
          </span>
        )}
      </div>

      {/* Content */}
      <div
        className={`flex flex-1 flex-col ${
          isFeatured ? 'justify-between p-6 sm:p-8 lg:p-10' : 'p-5 sm:p-6'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="tech-label text-starlight/70">
              {certificate.index} / {certificate.achievement ? 'Featured Achievement' : certificate.type ?? 'Certificate'}
            </span>
            {certificate.date && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/80 tabular-nums">
                {certificate.date}
              </span>
            )}
          </div>

          <h2
            className={`mt-3 font-display font-medium leading-[1.16] tracking-[-0.025em] text-frost-white ${
              isFeatured ? 'text-[clamp(1.5rem,2.6vw,2.2rem)]' : 'text-[1.15rem] sm:text-[1.22rem]'
            }`}
          >
            {certificate.title}
          </h2>

          <p
            className={`mt-2.5 text-silver-grey ${
              isFeatured ? 'text-[0.95rem] leading-[1.6]' : 'text-[0.875rem] leading-[1.55]'
            }`}
          >
            {certificate.issuer}
          </p>

          {certificate.type && !isFeatured && (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/75">
              {certificate.type}
            </p>
          )}
          {isFeatured && (
            <p className="mt-4 max-w-lg text-[0.875rem] leading-[1.65] text-frost-grey/80">
              Awarded first rank in the Beginner Track at BuildLab &apos;26 hosted
              by Techspace, SRM University Sonepat.
            </p>
          )}
        </div>

        {/* Actions */}
        <div
          className={`mt-6 flex flex-wrap items-center gap-2.5 border-t border-starlight/10 pt-5 ${
            isFeatured ? 'sm:mt-8' : ''
          }`}
        >
          <button
            type="button"
            onClick={(event) => onView(certificate, event.currentTarget)}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-sm px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 sm:min-h-[40px] ${
              isFeatured
                ? 'border border-frost-white bg-frost-white text-void hover:bg-starlight'
                : 'border border-starlight/28 bg-starlight/6 text-frost-white hover:border-frost-white hover:bg-frost-white hover:text-void'
            }`}
          >
            View Certificate
          </button>

          {isAvailable && (
            <a
              href={certificate.assetPath}
              download={certificate.downloadFilename}
              aria-label={`Download ${certificate.title}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-starlight/18 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey transition-colors duration-200 hover:border-starlight/45 hover:text-frost-white sm:min-h-[40px]"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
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
          )}
        </div>
      </div>
    </article>
  )
}
