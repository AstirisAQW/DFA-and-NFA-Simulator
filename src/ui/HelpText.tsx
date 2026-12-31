import type { ComponentProps } from 'react'

export function HelpText(attributes: ComponentProps<'p'>) {
  return <p className="mt-2 text-small text-ink-muted" {...attributes} />
}
