import { isAcceptState, type Automaton, type StateName } from './automaton'
import type { Run, RunStep } from './run'

const listFormat = new Intl.ListFormat('en', { type: 'conjunction' })

export const listStates = (states: readonly StateName[]) => listFormat.format(states)

export function explainStep(step: RunStep): string {
  const active = listStates(step.activeStates)
  if (step.kind === 'start') return `Start in ${active}.`
  if (step.kind === 'epsilon') return `Follow ε without reading: now in ${active}.`
  return `Read ${step.symbol}: now in ${active}.`
}

export function explainVerdict(automaton: Automaton, run: Run): string {
  const lastStep = run.steps.at(-1)
  if (!lastStep) return ''
  if (lastStep.activeStates.length === 0) {
    return `No transition on ${lastStep.symbol} from ${listStates(lastStep.previousStates)}, so the machine stops.`
  }

  const reachedAcceptStates = lastStep.activeStates.filter((state) =>
    isAcceptState(automaton, state),
  )
  if (reachedAcceptStates.length > 0) {
    const noun = reachedAcceptStates.length === 1 ? 'an accept state' : 'accept states'
    return `The input ends in ${listStates(reachedAcceptStates)}, ${noun}.`
  }
  const reason =
    lastStep.activeStates.length === 1 ? 'not an accept state' : 'none of them accept states'
  return `The input ends in ${listStates(lastStep.activeStates)}, ${reason}.`
}
