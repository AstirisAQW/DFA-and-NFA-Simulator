import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { EditorCommands, EditProblem } from '../../application/machineEditor'
import type { Automaton, StateName } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD_LABEL, FIELD_ROW, FULL_WIDTH_FIELD } from '../fields'
import { symbolHints } from '../symbolHints'
import { InspectorHeader } from './InspectorHeader'
import { PanelSection } from './PanelSection'
import { TransitionList } from './TransitionList'

interface TransitionInspectorProps {
  automaton: Automaton
  from: StateName
  to: StateName
  commands: EditorCommands
  onRemove: () => void
  onClose: () => void
}

export function TransitionInspector(props: TransitionInspectorProps) {
  const { automaton, from, to, commands } = props
  const [symbols, setSymbols] = useState('')
  const [problem, setProblem] = useState<EditProblem>(null)
  const transitions = automaton.transitions.filter(
    (transition) => transition.from === from && transition.to === to,
  )

  const addSymbols = (event: FormEvent) => {
    event.preventDefault()
    const refusal = commands.connectStates(from, symbols, to)
    setProblem(refusal)
    if (refusal === null) setSymbols('')
  }

  return (
    <PanelSection>
      <InspectorHeader title={`From ${from} to ${to}`} onClose={props.onClose} />
      <TransitionList transitions={transitions} onRemove={commands.removeTransition} />
      <form onSubmit={addSymbols}>
        <label className={FIELD_LABEL} htmlFor="more-symbols">
          More symbols
        </label>
        <div className={FIELD_ROW}>
          <input
            id="more-symbols"
            className={`${FULL_WIDTH_FIELD} font-notation`}
            autoComplete="off"
            value={symbols}
            placeholder={symbolHints(automaton.kind).placeholder}
            aria-invalid={problem !== null}
            aria-describedby={problem ? 'more-symbols-problem' : undefined}
            onChange={(event) => setSymbols(event.target.value)}
          />
          <Button>Add</Button>
        </div>
        <FieldProblem id="more-symbols-problem" problem={problem} />
      </form>
      <Button look="danger" className="mt-6" onClick={props.onRemove}>
        <Trash2 aria-hidden />
        Delete arrow
      </Button>
    </PanelSection>
  )
}
