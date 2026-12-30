import type { LanguageStat } from '@/types/github'

interface LanguageDistributionProps {
  languages: LanguageStat[]
  totalBytes: number
  loading: boolean
}

const TONE_PALETTE: readonly string[] = [
  '#F5F6F7',
  '#DCE8FF',
  '#B7D0F8',
  '#8E9AB0',
  '#63728B',
  '#425068',
  '#262E3D',
]

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`
  return `${bytes} B`
}

export function LanguageDistribution({
  languages,
  totalBytes,
  loading,
}: LanguageDistributionProps) {
  return (
    <div data-dash-card className="surface-glass flex h-full flex-col justify-between rounded-sm p-6 sm:p-7">
      <div>
        <div className="flex items-baseline justify-between border-b border-starlight/12 pb-4">
          <p className="tech-label text-frost-white">Language Distribution</p>
          {!loading && totalBytes > 0 && (
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey">
              {formatBytes(totalBytes)}
            </span>
          )}
        </div>

        {loading ? (
          <div className="mt-6 space-y-4">
            <div className="h-3 w-full animate-pulse rounded-[2px] bg-starlight/10" />
            <div className="h-24 w-full animate-pulse rounded-[2px] bg-starlight/8" />
          </div>
        ) : languages.length === 0 ? (
          <p className="mt-6 text-sm text-silver-grey">
            No public language byte data is available yet (or rate limit reached).
          </p>
        ) : (
          <>
            {/* Horizontal stacked bar */}
            <div
              className="mt-6 flex h-3 w-full overflow-hidden rounded-[2px] bg-void/70"
              role="img"
              aria-label={`Language breakdown: ${languages.map((l) => `${l.name} ${l.percentage.toFixed(1)}%`).join(', ')}`}
            >
              {languages.map((lang, idx) => (
                <div
                  key={lang.name}
                  data-lang-segment
                  className="h-full origin-left transition-opacity duration-200 hover:opacity-80"
                  style={{
                    width: `${lang.percentage}%`,
                    backgroundColor: TONE_PALETTE[idx % TONE_PALETTE.length],
                  }}
                  title={`${lang.name}: ${lang.percentage.toFixed(1)}%`}
                />
              ))}
            </div>

            {/* Individual language rows */}
            <ul className="mt-6 space-y-3.5">
              {languages.map((lang, idx) => (
                <li key={lang.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2.5 text-frost-grey">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-[1px]"
                        style={{
                          backgroundColor: TONE_PALETTE[idx % TONE_PALETTE.length],
                        }}
                      />
                      {lang.name}
                    </span>
                    <span className="font-mono text-[11px] text-silver-grey tabular-nums">
                      {lang.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-[2px] w-full overflow-hidden bg-starlight/10">
                    <div
                      data-lang-segment
                      className="h-full origin-left"
                      style={{
                        width: `${Math.max(lang.percentage, 1)}%`,
                        backgroundColor: TONE_PALETTE[idx % TONE_PALETTE.length],
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey/65">
        Aggregated from GitHub REST /languages
      </p>
    </div>
  )
}
