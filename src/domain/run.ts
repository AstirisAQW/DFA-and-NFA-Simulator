import {
  EPSILON,
  isAcceptState,
  type Automaton,
  type StateName,
  type Transition,
} from './automaton'

export type Verdict = 'accepted' | 'rejected'

export interface RunStep {
  kind: 'start' | 'read' | 'epsilon'
  symbol: string | null
  symbolsRead: number
  previousStates: readonly StateName[]
  activeStates: readonly StateName[]
  transitionsTaken: readonly Transition[]
}

export interface Run {
  steps: readonly RunStep[]
  verdict: Verdict
}

const uniqueTargets = (transitions: readonly Transition[]) => [
  ...new Set(transitions.map((transition) => transition.to)),
]

function followEpsilonTransitions(automaton: Automaton, origins: readonly StateName[]) {
  const reached = new Set(origins)
  const transitionsTaken: Transition[] = []
  const unexplored = [...origins]

  while (unexplored.length > 0) {
    const state = unexplored.pop()
    for (const transition of automaton.transitions) {
      const leadsSomewhereNew = !reached.has(transition.to)
      if (transition.from === state && transition.symbol === EPSILON && leadsSomewhereNew) {
        reached.add(transition.to)
        unexplored.push(transition.to)
        transitionsTaken.push(transition)
      }
    }
  }
  return { states: [...reached], transitionsTaken }
}

export function runAutomaton(automaton: Automaton, input: string): Run | null {
  if (automaton.startState === null) return null

  const steps: RunStep[] = []
  let activeStates: readonly StateName[] = []

  const enter = (step: Omit<RunStep, 'previousStates'>) => {
    steps.push({ ...step, previousStates: activeStates })
    activeStates = step.activeStates
  }

  const enterEpsilonClosure = (symbolsRead: number) => {
    const closure = followEpsilonTransitions(automaton, activeStates)
    if (closure.transitionsTaken.length === 0) return
    enter({
      kind: 'epsilon',
      symbol: EPSILON,
      symbolsRead,
      activeStates: closure.states,
      transitionsTaken: closure.transitionsTaken,
    })
  }

  enter({
    kind: 'start',
    symbol: null,
    symbolsRead: 0,
    activeStates: [automaton.startState],
    transitionsTaken: [],
  })
  enterEpsilonClosure(0)

  for (const [index, symbol] of [...input].entries()) {
    const transitionsTaken = automaton.transitions.filter(
      (transition) => transition.symbol === symbol && activeStates.includes(transition.from),
    )
    enter({
      kind: 'read',
      symbol,
      symbolsRead: index + 1,
      activeStates: uniqueTargets(transitionsTaken),
      transitionsTaken,
    })
    const isStuck = activeStates.length === 0
    if (isStuck) break
    enterEpsilonClosure(index + 1)
  }

  const endsInAcceptState = activeStates.some((state) => isAcceptState(automaton, state))
  return { steps, verdict: endsInAcceptState ? 'accepted' : 'rejected' }
}
