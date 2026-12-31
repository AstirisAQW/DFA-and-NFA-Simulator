import { FolderOpen, PanelRight, Redo2, Trash2, Undo2 } from 'lucide-react'
import { useRef } from 'react'
import type { ExampleMachine } from '../../application/exampleMachines'
import type { ExportFormat } from '../../application/machineFiles'
import type { AutomatonKind } from '../../domain/automaton'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { ExamplesMenu } from './ExamplesMenu'
import { ExportMenu } from './ExportMenu'

interface HeaderProps {
  kind: AutomatonKind
  canUndo: boolean
  canRedo: boolean
  hasStates: boolean
  isPanelVisible: boolean
  onChangeKind: (kind: AutomatonKind) => void
  onUndo: () => void
  onRedo: () => void
  onOpenExample: (example: ExampleMachine) => void
  onOpenFile: (file: File) => void
  onExport: (format: ExportFormat) => void
  onClear: () => void
  onTogglePanel: () => void
}

const AUTOMATON_KINDS: readonly { kind: AutomatonKind; description: string }[] = [
  { kind: 'DFA', description: 'Deterministic: one target per symbol' },
  { kind: 'NFA', description: 'Non-deterministic: many targets per symbol, and ε' },
]

const HEADER_GROUP = 'flex items-center gap-[2px]'

export function Header(props: HeaderProps) {
  const fileInput = useRef<HTMLInputElement>(null)

  const openChosenFile = (input: HTMLInputElement) => {
    const [file] = input.files ?? []
    if (file) props.onOpenFile(file)
    input.value = ''
  }

  return (
    <header className="flex shrink-0 justify-between border-b border-line px-2 py-1.5 phone:flex-wrap">
      <div className={HEADER_GROUP}>
        <img className="mr-2 ml-1.5 w-7" src="./favicon.svg" alt="" />
        <h1 className="mr-3 whitespace-nowrap compact:sr-only">DFA and NFA Simulator</h1>
        <fieldset className="mr-1 flex min-w-0 rounded-switch bg-hover p-[2px]">
          <legend className="sr-only">Automaton type</legend>
          {AUTOMATON_KINDS.map(({ kind, description }) => (
            <label key={kind} className="cursor-pointer" title={description}>
              <input
                type="radio"
                className="peer absolute opacity-0"
                name="automaton-kind"
                checked={props.kind === kind}
                onChange={() => props.onChangeKind(kind)}
              />
              <span className="grid h-[calc(var(--spacing-control)_-_4px)] place-items-center rounded-control px-3.5 font-semibold text-ink-muted peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-switch peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {kind}
              </span>
            </label>
          ))}
        </fieldset>
        <IconButton
          label="Undo"
          Icon={Undo2}
          look="quiet"
          title="Undo (Ctrl+Z)"
          disabled={!props.canUndo}
          onClick={props.onUndo}
        />
        <IconButton
          label="Redo"
          Icon={Redo2}
          look="quiet"
          title="Redo (Ctrl+Shift+Z)"
          disabled={!props.canRedo}
          onClick={props.onRedo}
        />
      </div>

      <div className={HEADER_GROUP}>
        <ExamplesMenu onOpenExample={props.onOpenExample} />
        <Button look="quiet" onClick={() => fileInput.current?.click()}>
          <FolderOpen aria-hidden />
          <span className="compact:sr-only">Open</span>
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Machine file"
          hidden
          onChange={(event) => openChosenFile(event.currentTarget)}
        />
        <ExportMenu hasDiagram={props.hasStates} onExport={props.onExport} />
        <IconButton
          label="Clear"
          Icon={Trash2}
          look="quiet"
          className="ml-3"
          title="Clear the canvas"
          disabled={!props.hasStates}
          onClick={props.onClear}
        />
        <IconButton
          label="Side panel"
          Icon={PanelRight}
          look="quiet"
          className="phone:hidden"
          aria-pressed={props.isPanelVisible}
          title={props.isPanelVisible ? 'Hide the side panel to present' : 'Show the side panel'}
          onClick={props.onTogglePanel}
        />
      </div>
    </header>
  )
}
