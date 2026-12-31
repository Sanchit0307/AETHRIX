export type AssetStatus = 'checking' | 'available' | 'missing'

const pdfStatusCache = new Map<string, AssetStatus>()

export function getCachedPdfStatus(assetPath: string): AssetStatus | undefined {
  return pdfStatusCache.get(assetPath)
}

export function checkPdfAvailability(
  assetPath: string,
  signal?: AbortSignal,
): Promise<AssetStatus> {
  const cached = pdfStatusCache.get(assetPath)
  if (cached) return Promise.resolve(cached)

  return fetch(assetPath, { method: 'HEAD', signal })
    .then((response) => {
      const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''
      const isValidPdf = response.ok && contentType.includes('pdf')
      const status: AssetStatus = isValidPdf ? 'available' : 'missing'
      pdfStatusCache.set(assetPath, status)
      return status
    })
    .catch((error: unknown) => {
      if ((error as Error)?.name === 'AbortError') return 'checking'
      return 'missing'
    })
}
