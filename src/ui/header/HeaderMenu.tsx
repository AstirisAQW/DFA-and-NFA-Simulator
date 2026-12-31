import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { Button } from '../Button'
import { POPOVER } from '../surfaces'

interface HeaderMenuProps {
  id: string
  label: string
  Icon: LucideIcon
  hidesLabelWhenNarrow?: boolean
  children: ReactNode
}

export function HeaderMenu({
  id,
  label,
  Icon,
  hidesLabelWhenNarrow = false,
  children,
}: HeaderMenuProps) {
  const anchorName = `--${id}`

  const closeAfterChoice = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('button')) event.currentTarget.hidePopover()
  }

  return (
    <div style={{ anchorName }}>
      <Button look="quiet" popoverTarget={id}>
        <Icon aria-hidden />
        <span className={hidesLabelWhenNarrow ? 'compact:sr-only' : undefined}>{label}</span>
        <ChevronDown aria-hidden className="w-[0.9rem]!" />
      </Button>
      <div
        id={id}
        className={`menu-below-button max-h-[calc(100dvh_-_4.5rem)] w-80 max-w-[calc(100vw_-_1.5rem)] p-1.5 ${POPOVER}`}
        popover="auto"
        style={{ positionAnchor: anchorName }}
        onClick={closeAfterChoice}
      >
        {children}
      </div>
    </div>
  )
}

interface HeaderMenuItemProps {
  title: string
  description: string
  isDisabled?: boolean
  onChoose: () => void
}

export function HeaderMenuItem(props: HeaderMenuItemProps) {
  return (
    <li>
      <button
        className="grid w-full rounded-control px-2.5 py-[0.4rem] text-left enabled:cursor-pointer enabled:hover:bg-hover disabled:cursor-not-allowed disabled:text-ink-muted"
        disabled={props.isDisabled}
        onClick={props.onChoose}
      >
        <strong className="font-semibold">{props.title}</strong>
        <span className="text-small text-ink-muted">{props.description}</span>
      </button>
    </li>
  )
}
