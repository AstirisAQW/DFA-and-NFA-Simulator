import {
  alphabetOf,
  countMissingTransitions,
  EPSILON,
  isAcceptState,
  targetsOf,
  type Automaton,
  type StateName,
} from '../../domain/automaton'
import type { RunStep } from '../../domain/run'
import { HelpText } from '../HelpText'
import type { Selection } from '../selection'
import { PanelSection } from './PanelSection'

const CELL = 'border-b border-line px-2.5 py-2 text-left'
const COLUMN_HEADING = `${CELL} font-semibold text-ink-muted`
const USED_CELL = `${CELL} bg-accent-soft font-strong text-accent-strong`

const STATE_BUTTON =
  'flex w-full cursor-pointer items-baseline gap-2 rounded-control px-2.5 py-1.5 font-strong'

function stateButtonLook(isActive: boolean, isSelected: boolean) {
  if (isActive) return 'bg-accent text-white'
  return isSelected ? 'bg-accent-soft text-accent-strong' : 'hover:bg-hover'
}

interface TransitionTableProps {
  automaton: Automaton
  selection: Selection
  onSelect: (selection: Selection) => void
  step: RunStep | null
}

const roleOf = (automaton: Automaton, state: StateName) =>
  [automaton.startState === state && 'start', isAcceptState(automaton, state) && 'accept']
    .filter(Boolean)
    .join(', ')

export function TransitionTable({ automaton, selection, onSelect, step }: TransitionTableProps) {
  if (automaton.states.length === 0) return null

  const columns =
    automaton.kind === 'NFA' ? [...alphabetOf(automaton), EPSILON] : alphabetOf(automaton)
  const missingCount = countMissingTransitions(automaton)
  const wasUsed = (state: StateName, symbol: string) =>
    step?.transitionsTaken.some(
      (transition) => transition.from === state && transition.symbol === symbol,
    ) ?? false

  return (
    <PanelSection>
      <h2 className="mb-2.5">Transition table</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th scope="col" className={COLUMN_HEADING}>
                State
              </th>
              {columns.map((symbol) => (
                <th key={symbol} scope="col" className={`${COLUMN_HEADING} font-notation`}>
                  {symbol}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {automaton.states.map((state) => {
              const isSelected = selection?.type === 'state' && selection.state === state
              const isActive = step?.activeStates.includes(state) ?? false
              return (
                <tr key={state}>
                  <th scope="row" className="border-b border-line py-0.5">
                    <button
                      className={`${STATE_BUTTON} ${stateButtonLook(isActive, isSelected)}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelect({ type: 'state', state })}
                    >
                      {state}
                      <span className="text-small font-normal">{roleOf(automaton, state)}</span>
                    </button>
                  </th>
                  {columns.map((symbol) => (
                    <td key={symbol} className={wasUsed(state, symbol) ? USED_CELL : CELL}>
                      {targetsOf(automaton, state, symbol).join(', ') || (
                        <span
                          className={automaton.kind === 'DFA' ? 'text-rejected' : 'text-ink-muted'}
                        >
                          {automaton.kind === 'DFA' ? 'none' : '–'}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {missingCount > 0 && (
        <HelpText>
          {missingCount === 1 ? '1 transition is' : `${missingCount} transitions are`} missing. A
          string that needs a missing transition is rejected.
        </HelpText>
      )}
    </PanelSection>
  )
}
