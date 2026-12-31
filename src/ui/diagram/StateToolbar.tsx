import { CircleDot, LogIn, Repeat2, Trash2 } from 'lucide-react'
import type { RefObject } from 'react'
import type { Point } from '../../application/machineDocument'
import type { EditorCommands } from '../../application/machineEditor'
import { isAcceptState, type Automaton, type StateName } from '../../domain/automaton'
import { Button } from '../Button'
import { FieldProblem } from '../FieldProblem'
import { FIELD } from '../fields'
import { IconButton } from '../IconButton'
import { FLOATING } from '../surfaces'
import { useStateNameField } from '../useStateNameField'
import { anchorStyle } from './anchorStyle'

interface StateToolbarProps {
  automaton: Automaton
  state: StateName
  commands: EditorCommands
  anchor: Point
  nameField: RefObject<HTMLInputElement | null>
  onRenamed: (newName: StateName) => void
  onProblem: (problem: string) => void
  onAddLoop: () => void
  onRemove: () => void
}

export function StateToolbar(props: StateToolbarProps) {
  const { automaton, state, commands } = props
  const nameField = useStateNameField(props)

  const isStart = automaton.startState === state
  const isAccept = isAcceptState(automaton, state)

  return (
    <div
      className={`absolute max-w-[calc(100%_-_1.5rem)] p-[3px] toolbar-below-anchor [--half-width:10.75rem] phone:[--half-width:8.75rem] ${FLOATING}`}
      role="group"
      aria-label={`Edit state ${state}`}
      style={anchorStyle(props.anchor)}
    >
      <div className="flex gap-[2px]">
        <input
          ref={props.nameField}
          className={`${FIELD} mr-[2px] w-21 font-semibold`}
          aria-label="State name"
          aria-describedby={nameField.problem ? 'toolbar-problem' : undefined}
          onBlur={nameField.renameOnLeaving}
          {...nameField.inputProps}
        />
        <Button
          look="quiet"
          shape="tightText"
          aria-pressed={isStart}
          aria-label="Start"
          title="Make this the start state"
          onClick={() => commands.setStartState(isStart ? null : state)}
        >
          <LogIn aria-hidden />
          <span className="phone:hidden">Start</span>
        </Button>
        <Button
          look="quiet"
          shape="tightText"
          aria-pressed={isAccept}
          aria-label="Accept"
          title="Make this an accept state"
          onClick={() => commands.setAccepting(state, !isAccept)}
        >
          <CircleDot aria-hidden />
          <span className="phone:hidden">Accept</span>
        </Button>
        <Button
          look="quiet"
          shape="tightText"
          aria-label="Loop"
          title="Add a loop"
          onClick={props.onAddLoop}
        >
          <Repeat2 aria-hidden />
          <span className="phone:hidden">Loop</span>
        </Button>
        <IconButton
          look="quietDanger"
          className="ml-2"
          label={`Delete ${state}`}
          Icon={Trash2}
          title="Delete state"
          onClick={props.onRemove}
        />
      </div>
      <FieldProblem
        id="toolbar-problem"
        problem={nameField.problem}
        spacing="max-w-76 px-2 py-1.5"
      />
    </div>
  )
}
