import type { EditorCommands } from '../../application/machineEditor'
import type { Automaton } from '../../domain/automaton'
import type { RunStep } from '../../domain/run'
import type { Selection } from '../selection'
import { AddStateForm } from './AddStateForm'
import { AddTransitionForm } from './AddTransitionForm'
import { StateInspector } from './StateInspector'
import { TransitionInspector } from './TransitionInspector'
import { TransitionTable } from './TransitionTable'

interface SidePanelProps {
  automaton: Automaton
  commands: EditorCommands
  selection: Selection
  onSelect: (selection: Selection) => void
  onRemoveSelection: () => void
  onProblem: (problem: string) => void
  step: RunStep | null
}

export function SidePanel(props: SidePanelProps) {
  const { automaton, commands, selection, onSelect } = props
  const closeInspector = () => onSelect(null)

  return (
    <aside
      className="w-82 shrink-0 overflow-y-auto border-l border-line compact:w-74 phone:w-auto phone:border-t phone:border-l-0"
      aria-label="Build and inspect"
    >
      {selection === null && (
        <>
          <AddStateForm automaton={automaton} onAdd={commands.addState} />
          <AddTransitionForm automaton={automaton} onConnect={commands.connectStates} />
        </>
      )}
      {selection?.type === 'state' && (
        <StateInspector
          automaton={automaton}
          state={selection.state}
          commands={commands}
          onRenamed={(state) => onSelect({ type: 'state', state })}
          onProblem={props.onProblem}
          onRemove={props.onRemoveSelection}
          onClose={closeInspector}
        />
      )}
      {selection?.type === 'edge' && (
        <TransitionInspector
          key={JSON.stringify(selection)}
          automaton={automaton}
          from={selection.from}
          to={selection.to}
          commands={commands}
          onRemove={props.onRemoveSelection}
          onClose={closeInspector}
        />
      )}
      <TransitionTable
        automaton={automaton}
        selection={selection}
        onSelect={onSelect}
        step={props.step}
      />
    </aside>
  )
}
