import { useEffect, useState, type FormEvent } from 'react'
import type { Point } from '../../application/machineDocument'
import type { EditProblem } from '../../application/machineEditor'
import type { AutomatonKind } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD_ROW, FULL_WIDTH_FIELD } from '../fields'
import { HelpText } from '../HelpText'
import { FLOATING } from '../surfaces'
import { symbolHints } from '../symbolHints'
import { anchorStyle } from './anchorStyle'
import type { Connection } from './useDiagramGestures'

interface SymbolEditorProps {
  connection: Connection
  currentSymbols: string
  kind: AutomatonKind
  anchor: Point
  onSave: (symbols: string) => EditProblem
  onClose: () => void
  findSelectedItem: () => SVGElement | null | undefined
}

function useReturnFocusForKeyboardUsers(findSelectedItem: SymbolEditorProps['findSelectedItem']) {
  const [opener] = useState(() => document.activeElement as HTMLElement | SVGElement | null)
  const [isKeyboardUser] = useState(() => opener?.matches(':focus-visible') ?? false)

  useEffect(
    () => () => {
      if (!isKeyboardUser || document.activeElement !== document.body) return
      const target = opener?.isConnected ? opener : findSelectedItem()
      target?.focus()
    },
    [],
  )
}

export function SymbolEditor(props: SymbolEditorProps) {
  const { connection, currentSymbols } = props
  const hints = symbolHints(props.kind)
  const [symbols, setSymbols] = useState(currentSymbols)
  const [problem, setProblem] = useState<EditProblem>(null)
  useReturnFocusForKeyboardUsers(props.findSelectedItem)

  const save = (event: FormEvent) => {
    event.preventDefault()
    const refusal = props.onSave(symbols)
    setProblem(refusal)
    if (refusal === null) props.onClose()
  }

  return (
    <form
      className={`absolute w-[min(21rem,100%_-_1.5rem)] p-3 editor-below-anchor ${FLOATING}`}
      style={anchorStyle(props.anchor)}
      onSubmit={save}
      onKeyDown={(event) => event.key === 'Escape' && props.onClose()}
    >
      <label htmlFor="edge-symbols">
        Symbols from {connection.from} to {connection.to}
      </label>
      <div className={FIELD_ROW}>
        <input
          id="edge-symbols"
          className={`${FULL_WIDTH_FIELD} font-notation`}
          autoFocus
          autoComplete="off"
          value={symbols}
          placeholder={hints.placeholder}
          aria-invalid={problem !== null}
          aria-describedby="edge-symbols-help"
          onFocus={(event) => event.target.select()}
          onChange={(event) => setSymbols(event.target.value)}
        />
        <Button look="primary">{currentSymbols ? 'Save' : 'Add'}</Button>
        <Button type="button" look="quiet" onClick={props.onClose}>
          Cancel
        </Button>
      </div>
      <FieldProblem id="edge-symbols-help" problem={problem} />
      {problem === null && <HelpText id="edge-symbols-help">{hints.help}</HelpText>}
    </form>
  )
}
