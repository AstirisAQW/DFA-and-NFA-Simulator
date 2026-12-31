import { CircleHelp, X } from 'lucide-react'
import { IconButton } from '../IconButton'
import { POPOVER } from '../surfaces'

const HELP_ID = 'diagram-help'

const HELP_SECTIONS = [
  {
    title: 'Edit the diagram',
    entries: [
      ['Add a state', 'Double-click the canvas'],
      ['Move a state', 'Drag it'],
      ['Rename a state', 'Double-click it'],
      ['Connect states', 'Drag the blue dot to another state'],
      ['Change symbols', 'Double-click an arrow'],
    ],
  },
  {
    title: 'Keyboard',
    entries: [
      ['Select, Add state, Connect', 'V, A, C'],
      ['Play or pause', 'Space'],
      ['Step back or forward', '← →'],
      ['Move a state', 'Tab to it, then arrow keys'],
      ['Delete the selected item', 'Delete'],
      ['Undo, redo', 'Ctrl+Z, Ctrl+Shift+Z'],
      ['Cancel', 'Esc'],
    ],
  },
] as const

export function HelpPopover() {
  return (
    <>
      <IconButton
        look="quiet"
        label="Help"
        Icon={CircleHelp}
        title="Help and shortcuts"
        popoverTarget={HELP_ID}
      />
      <div
        id={HELP_ID}
        className={`m-auto max-h-[calc(100dvh_-_1.5rem)] w-[min(27rem,100vw_-_1.5rem)] px-5 pt-4.5 pb-5 backdrop:bg-ink/25 ${POPOVER}`}
        popover="auto"
        role="dialog"
        aria-label="Help"
      >
        <IconButton
          look="quiet"
          className="float-right -mt-1.5 -mr-2 -mb-6"
          label="Close help"
          Icon={X}
          popoverTarget={HELP_ID}
          popoverTargetAction="hide"
        />
        {HELP_SECTIONS.map(({ title, entries }) => (
          <section key={title} className="[section+&]:mt-5">
            <h2>{title}</h2>
            <dl className="mt-1.5">
              {entries.map(([action, input]) => (
                <div
                  key={action}
                  className="flex justify-between gap-4 border-b border-line py-1.5"
                >
                  <dt>{action}</dt>
                  <dd className="text-right text-ink-muted">{input}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  )
}
