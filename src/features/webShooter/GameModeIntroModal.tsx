import { isTouchPrimaryDevice, webShooterController } from '@/features/webShooter/controller'

const CONTROLS: readonly { key: string; action: string }[] = [
  { key: 'Click & Hold', action: 'Attach web' },
  { key: 'Move Pointer', action: 'Control swing' },
  { key: 'Release', action: 'Detach and preserve momentum' },
  { key: 'Scroll', action: 'Explore the portfolio while playing' },
  { key: 'Escape', action: 'Exit Game Mode' },
]

export function GameModeIntroModal() {
  const touchOnly = isTouchPrimaryDevice()

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-mode-intro-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/70 p-[var(--gutter-inline)] backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          webShooterController.closeIntro()
        }
      }}
    >
      <div className="surface-glass w-full max-w-md rounded-md border-starlight/25 bg-graphite/90 p-6 shadow-[0_32px_80px_rgba(0,0,0,0.65)] sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-starlight/12 pb-4">
          <div>
            <p className="tech-label text-starlight/75">Hidden Experience</p>
            <h2
              id="game-mode-intro-title"
              className="mt-1.5 font-display text-2xl font-medium tracking-[-0.025em] text-frost-white"
            >
              AETHRIX Game Mode
            </h2>
          </div>
          <button
            type="button"
            onClick={() => webShooterController.closeIntro()}
            aria-label="Close Game Mode introduction"
            className="inline-flex min-h-[36px] items-center px-2 font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:text-frost-white"
          >
            Close
          </button>
        </div>

        <p className="mt-4 text-[0.9rem] leading-[1.65] text-frost-grey/85">
          Swing across the portfolio with an interactive physics-driven web
          shooter. While active, normal website clicks and text selection are
          locked so you can play freely.
        </p>

        <ul className="mt-5 divide-y divide-starlight/10 border-y border-starlight/10">
          {CONTROLS.map((item) => (
            <li
              key={item.key}
              className="flex items-baseline justify-between gap-4 py-2.5 text-xs"
            >
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-frost-white">
                {item.key}
              </span>
              <span className="text-right text-silver-grey">{item.action}</span>
            </li>
          ))}
        </ul>

        {touchOnly && (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-starlight/80">
            Desktop pointer required — disabled on touch devices for now.
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={touchOnly}
            onClick={() => webShooterController.activate()}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-sm border border-frost-white bg-frost-white px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-void transition-all duration-200 hover:bg-starlight disabled:cursor-not-allowed disabled:opacity-45"
          >
            Enter Game Mode
          </button>
          <button
            type="button"
            onClick={() => webShooterController.closeIntro()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-starlight/25 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors hover:border-frost-white hover:text-frost-white"
          >
            Cancel
          </button>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/65">
          Shortcut: Alt + Shift + W
        </p>
      </div>
    </div>
  )
}
