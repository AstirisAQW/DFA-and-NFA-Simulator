import type { StateName, Transition } from '../../domain/automaton'
import type { Run, RunStep, Verdict } from '../../domain/run'

export interface Highlight {
  currentStates: readonly StateName[]
  transitionsTaken: readonly Transition[]
  verdict: Verdict | null
}

const activeStatesOrWhereItStuck = ({ activeStates, previousStates }: RunStep) =>
  activeStates.length > 0 ? activeStates : previousStates

export const describeHighlight = (step: RunStep | null, finishedRun: Run | null): Highlight => ({
  currentStates: step ? activeStatesOrWhereItStuck(step) : [],
  transitionsTaken: step?.transitionsTaken ?? [],
  verdict: step && finishedRun ? finishedRun.verdict : null,
})
