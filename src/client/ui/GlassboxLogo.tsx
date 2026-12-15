/**
 * The DSHG product mark.
 *
 * Renders the package artwork itself — the violet ring with the whale in its
 * opening — not a redrawn approximation. The bitmap ships inline as a data URI
 * (see `logo.ts`) because the client bundle is a single module the shell loads
 * through its module table: there is no static-asset route behind `dsh-app://`,
 * so an `<img src="./icon.png">` would not resolve.
 *
 * One component for every surface (sidebar entry, page header tile), so the
 * mark cannot drift between places.
 */
import type { CSSProperties } from 'react'
import { DSHG_LOGO_DATA_URI } from './logo.ts'

export interface GlassboxLogoProps {
  readonly size?: number
  readonly className?: string | undefined
  /** Extra inline style, e.g. the sidebar's active/inactive opacity. */
  readonly style?: CSSProperties | undefined
}

/**
 * Render the mark at a square size.
 * @param props - pixel size, an optional class name, and extra inline style.
 */
export function GlassboxLogo({ size = 24, className, style }: GlassboxLogoProps): JSX.Element {
  return (
    <img
      src={DSHG_LOGO_DATA_URI}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={className}
      style={{ display: 'block', width: size, height: size, objectFit: 'contain', ...style }}
    />
  )
}

/** Resting opacity: the shell's own entries sit dimmed; the open one is full. */
const RESTING_OPACITY = 0.62

/**
 * The sidebar entry icon; the shell passes { size, active }.
 *
 * Size and dimming match DSHQ's `DshqIcon` exactly — default 16px, 0.62 at
 * rest — because the host renders every `sidebar.panellist` icon at 16px and a
 * larger mark makes the plugin's row sit out of line with DSHQ and DSHC.
 */
export function GlassboxIcon({ size = 16, active = false }: { size?: number; active?: boolean }): JSX.Element {
  return (
    <GlassboxLogo
      size={size}
      style={{
        opacity: active === true ? 1 : RESTING_OPACITY,
        transition: 'opacity .15s ease',
      }}
    />
  )
}
