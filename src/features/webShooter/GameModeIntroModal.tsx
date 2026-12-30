import { webShooterController } from '@/features/webShooter/controller'
import { resolveWebShooterInputMode } from '@/features/webShooter/inputMode'

const DESKTOP_CONTROLS: readonly { key: string; action: string }[] = [
  { key: 'Click & Hold', action: 'Attach web to anchor' },
  { key: 'Move Pointer', action: 'Guide swing & tension' },
  { key: 'Release', action: 'Detach with momentum' },
  { key: 'Scroll', action: 'Browse portfolio while swinging' },
  { key: 'Escape', action: 'Exit Game Mode' },
]

const MOBILE_CONTROLS: readonly { key: string; action: string }[] = [
  { key: 'Touch & Hold', action: 'Attach web to anchor' },
  { key: 'Drag', action: 'Guide swing & momentum' },
  { key: 'Release', action: 'Detach & glide' },
  { key: 'Right Rail', action: 'Scroll portfolio normally' },
  { key: 'Exit Button', action: 'Leave Game Mode anytime' },
]

export function GameModeIntroModal() {
  const inputMode = resolveWebShooterInputMode()
  const isMobile = inputMode === 'mobile'
  const unsupported = inputMode === 'unsupported'
  const controls = isMobile ? MOBILE_CONTROLS : DESKTOP_CONTROLS

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-mode-intro-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/72 p-[var(--gutter-inline)] backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          webShooterController.closeIntro()
        }
      }}
    >
      <div className="surface-glass w-full max-w-[26rem] rounded-md border-starlight/22 bg-graphite/92 p-5 shadow-[0_32px_84px_rgba(0,0,0,0.68)] sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-starlight/12 pb-4">
          <div>
            <p className="tech-label text-starlight/75">
              {isMobile ? 'Touch / Web Swinging' : 'Interactive / Web Swinging'}
            </p>
            <h2
              id="game-mode-intro-title"
              className="mt-1.5 font-display text-[1.45rem] font-medium leading-none tracking-[-0.03em] text-frost-white sm:text-[1.6rem]"
            >
              AETHRIX Game Mode
            </h2>
          </div>
          <button
            type="button"
            onClick={() => webShooterController.closeIntro()}
            aria-label="Close Game Mode introduction"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-silver-grey transition-colors hover:text-frost-white sm:min-h-[34px] sm:min-w-0"
          >
            {isMobile ? 'Close' : 'Esc'}
          </button>
        </div>

        <p className="mt-4 text-[0.875rem] leading-[1.62] text-frost-grey/85">
          {isMobile
            ? 'Swing inside the main touch area using portrait viewport anchors. Use the narrow right-edge Scroll Rail to browse the portfolio normally while playing.'
            : 'Swing across the cosmic canvas using safe viewport anchors. While active, underlying clicks and text selection are locked so you can play without disturbing the portfolio.'}
        </p>

        <ul className="mt-5 space-y-2.5 border-y border-starlight/10 py-4">
          {controls.map((item) => (
            <li
              key={item.key}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <kbd className="shrink-0 rounded-[3px] border border-starlight/22 bg-void/65 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-frost-white">
                {item.key}
              </kbd>
              <span className="text-right text-silver-grey">{item.action}</span>
            </li>
          ))}
        </ul>

        {unsupported && (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-starlight/80">
            Pointer Events are not supported on this device.
          </p>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled={unsupported}
            onClick={() => webShooterController.activate()}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-sm border border-frost-white bg-frost-white px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-void transition-colors duration-200 hover:bg-starlight disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[44px]"
          >
            Enter Game Mode
          </button>
          <button
            type="button"
            onClick={() => webShooterController.closeIntro()}
            className="inline-flex min-h-[46px] items-center justify-center rounded-sm border border-starlight/22 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:border-frost-white hover:text-frost-white sm:min-h-[44px]"
          >
            Cancel
          </button>
        </div>

        {!isMobile && (
          <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/60">
            Toggle anytime with Alt + Shift + W
          </p>
        )}
      </div>
    </div>
  )
}
