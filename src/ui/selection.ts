import type { Automaton, StateName } from '../domain/automaton'

export type Selection =
  { type: 'state'; state: StateName } | { type: 'edge'; from: StateName; to: StateName } | null

export function keepIfPresent(selection: Selection, automaton: Automaton): Selection {
  if (selection === null) return null
  const isPresent =
    selection.type === 'state'
      ? automaton.states.includes(selection.state)
      : automaton.transitions.some(({ from, to }) => from === selection.from && to === selection.to)
  return isPresent ? selection : null
}
