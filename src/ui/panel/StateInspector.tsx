import { Trash2 } from 'lucide-react'
import type { FocusEvent, FormEvent } from 'react'
import type { EditorCommands } from '../../application/machineEditor'
import { isAcceptState, type Automaton, type StateName } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD_LABEL, FIELD_ROW, FULL_WIDTH_FIELD } from '../fields'
import { HelpText } from '../HelpText'
import { useStateNameField } from '../useStateNameField'
import { InspectorHeader } from './InspectorHeader'
import { PanelSection } from './PanelSection'
import { RoleCheckboxes } from './RoleCheckboxes'
import { TransitionList } from './TransitionList'

interface StateInspectorProps {
  automaton: Automaton
  state: StateName
  commands: EditorCommands
  onRenamed: (newName: StateName) => void
  onProblem: (problem: string) => void
  onRemove: () => void
  onClose: () => void
}

export function StateInspector(props: StateInspectorProps) {
  const { automaton, state, commands } = props
  const nameField = useStateNameField(props)
  const outgoing = automaton.transitions.filter((transition) => transition.from === state)

  const submitName = (event: FormEvent) => {
    event.preventDefault()
    nameField.rename()
  }

  const leaveForm = (event: FocusEvent<HTMLFormElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) nameField.renameOnLeaving(event)
  }

  return (
    <PanelSection>
      <InspectorHeader title={`State ${state}`} onClose={props.onClose} />
      <form onSubmit={submitName} onBlur={leaveForm}>
        <label className={FIELD_LABEL} htmlFor="rename-state">
          Name
        </label>
        <div className={FIELD_ROW}>
          <input
            id="rename-state"
            className={FULL_WIDTH_FIELD}
            aria-describedby={nameField.problem ? 'rename-problem' : undefined}
            {...nameField.inputProps}
          />
          <Button disabled={nameField.isUnchanged}>Rename</Button>
        </div>
        <FieldProblem id="rename-problem" problem={nameField.problem} />
      </form>
      <RoleCheckboxes
        isStart={automaton.startState === state}
        isAccept={isAcceptState(automaton, state)}
        onChangeStart={(isStart) => commands.setStartState(isStart ? state : null)}
        onChangeAccept={(isAccept) => commands.setAccepting(state, isAccept)}
      />
      <h3 className="mt-4.5 mb-1">Outgoing transitions</h3>
      {outgoing.length > 0 ? (
        <TransitionList transitions={outgoing} onRemove={commands.removeTransition} />
      ) : (
        <HelpText>None yet. Use Connect on the canvas to add one.</HelpText>
      )}
      <Button look="danger" className="mt-6" onClick={props.onRemove}>
        <Trash2 aria-hidden />
        Delete state
      </Button>
    </PanelSection>
  )
}
