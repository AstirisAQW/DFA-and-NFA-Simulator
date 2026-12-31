import { useState, type FormEvent } from 'react'
import type { EditorCommands, EditProblem } from '../../application/machineEditor'
import type { Automaton, StateName } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD_LABEL, FULL_WIDTH_FIELD } from '../fields'
import { HelpText } from '../HelpText'
import { symbolHints } from '../symbolHints'
import { PANEL_SECTION } from './PanelSection'

const LABELLED_FIELD = `${FULL_WIDTH_FIELD} mt-1 text-body`
const LABELLED_SELECT = `${LABELLED_FIELD} disabled:opacity-70`

interface AddTransitionFormProps {
  automaton: Automaton
  onConnect: EditorCommands['connectStates']
}

export function AddTransitionForm({ automaton, onConnect }: AddTransitionFormProps) {
  const { states, kind } = automaton
  const hints = symbolHints(kind)
  const [chosenFrom, setFrom] = useState<StateName>('')
  const [chosenTo, setTo] = useState<StateName>('')
  const [symbols, setSymbols] = useState('')
  const [problem, setProblem] = useState<EditProblem>(null)

  const existingOrFirst = (state: StateName) => (states.includes(state) ? state : (states[0] ?? ''))
  const from = existingOrFirst(chosenFrom)
  const to = existingOrFirst(chosenTo)
  const hasStates = states.length > 0

  const addTransition = (event: FormEvent) => {
    event.preventDefault()
    const refusal = onConnect(from, symbols, to)
    setProblem(refusal)
    if (refusal === null) setSymbols('')
  }

  const stateOptions = states.map((state) => <option key={state}>{state}</option>)

  return (
    <form className={PANEL_SECTION} onSubmit={addTransition}>
      <h2 className="mb-2.5">Add a transition</h2>
      <fieldset className="grid min-w-0 grid-cols-3 gap-x-2 gap-y-2.5" disabled={!hasStates}>
        <legend className="sr-only">Transition</legend>
        <label className={FIELD_LABEL}>
          From
          <select
            className={LABELLED_SELECT}
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          >
            {stateOptions}
          </select>
        </label>
        <label className={FIELD_LABEL}>
          Symbols
          <input
            className={`${LABELLED_FIELD} font-notation`}
            autoComplete="off"
            value={symbols}
            placeholder={hints.placeholder}
            aria-invalid={problem !== null}
            aria-describedby="transition-help"
            onChange={(event) => setSymbols(event.target.value)}
          />
        </label>
        <label className={FIELD_LABEL}>
          To
          <select
            className={LABELLED_SELECT}
            value={to}
            onChange={(event) => setTo(event.target.value)}
          >
            {stateOptions}
          </select>
        </label>
        <Button className="col-span-full">Add transition</Button>
      </fieldset>
      <FieldProblem id="transition-help" problem={problem} />
      {problem === null && (
        <HelpText id="transition-help">{hasStates ? hints.help : 'Add a state first.'}</HelpText>
      )}
    </form>
  )
}
