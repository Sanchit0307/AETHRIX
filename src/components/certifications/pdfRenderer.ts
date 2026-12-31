import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { CertificateEntry } from '@/data/certifications'

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null
const documentCache = new Map<string, Promise<PDFDocumentProxy>>()

/** Detects PDF certificates by declared assetType or URL file extension. */
export function isPdfCertificate(certificate: Pick<CertificateEntry, 'assetPath' | 'assetType'>): boolean {
  if (certificate.assetType === 'pdf') return true
  const cleanPath = certificate.assetPath.split(/[?#]/)[0].toLowerCase()
  return cleanPath.endsWith('.pdf')
}

function getPdfJs(): Promise<typeof import('pdfjs-dist')> {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = workerUrl
      return lib
    })
  }
  return pdfjsPromise
}

/**
 * Loads and caches a PDFDocumentProxy via PDF.js (v5+ uses non-eval rendering
 * by default for strict CSP compatibility).
 */
export function loadPdfDocument(url: string): Promise<PDFDocumentProxy> {
  const existing = documentCache.get(url)
  if (existing) return existing

  const promise = getPdfJs()
    .then(async (pdfjs) => {
      const loadingTask = pdfjs.getDocument({ url })
      return loadingTask.promise
    })
    .catch((error: unknown) => {
      // Allow retry on future mounts if transient network error occurs.
      documentCache.delete(url)
      throw error
    })

  documentCache.set(url, promise)
  return promise
}
