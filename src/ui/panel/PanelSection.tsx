import type { ReactNode } from 'react'

export const PANEL_SECTION = 'px-4 pt-4.5 pb-5 not-first:border-t not-first:border-line'

export function PanelSection({ children }: { children: ReactNode }) {
  return <section className={PANEL_SECTION}>{children}</section>
}
