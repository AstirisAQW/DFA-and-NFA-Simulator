import { useState, type FormEvent } from 'react'
import type { EditorCommands, EditProblem } from '../../application/machineEditor'
import { nextFreeStateName, type Automaton } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD_LABEL, FIELD_ROW, FULL_WIDTH_FIELD } from '../fields'
import { PANEL_SECTION } from './PanelSection'
import { RoleCheckboxes } from './RoleCheckboxes'

interface AddStateFormProps {
  automaton: Automaton
  onAdd: EditorCommands['addState']
}

export function AddStateForm({ automaton, onAdd }: AddStateFormProps) {
  const suggestedName = nextFreeStateName(automaton)
  const [name, setName] = useState('')
  const [isStart, setIsStart] = useState(false)
  const [isAccept, setIsAccept] = useState(false)
  const [problem, setProblem] = useState<EditProblem>(null)

  const addState = (event: FormEvent) => {
    event.preventDefault()
    const refusal = onAdd(name.trim() || suggestedName, { isStart, isAccept })
    setProblem(refusal)
    if (refusal !== null) return
    setName('')
    setIsStart(false)
    setIsAccept(false)
  }

  return (
    <form className={PANEL_SECTION} onSubmit={addState}>
      <h2 className="mb-2.5">Add a state</h2>
      <label className={FIELD_LABEL} htmlFor="state-name">
        Name
      </label>
      <div className={FIELD_ROW}>
        <input
          id="state-name"
          className={FULL_WIDTH_FIELD}
          autoComplete="off"
          value={name}
          placeholder={suggestedName}
          aria-invalid={problem !== null}
          aria-describedby={problem ? 'state-problem' : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        <Button>Add state</Button>
      </div>
      <FieldProblem id="state-problem" problem={problem} />
      <RoleCheckboxes
        isStart={isStart}
        isAccept={isAccept}
        onChangeStart={setIsStart}
        onChangeAccept={setIsAccept}
      />
    </form>
  )
}
