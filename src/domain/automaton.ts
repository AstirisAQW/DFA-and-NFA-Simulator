import { failure, success, type Result } from './result'

export const EPSILON = 'ε'

export type AutomatonKind = 'DFA' | 'NFA'

export type StateName = string

export interface Transition {
  from: StateName
  symbol: string
  to: StateName
}

export interface Automaton {
  kind: AutomatonKind
  states: readonly StateName[]
  startState: StateName | null
  acceptStates: readonly StateName[]
  transitions: readonly Transition[]
}

export const createAutomaton = (kind: AutomatonKind): Automaton => ({
  kind,
  states: [],
  startState: null,
  acceptStates: [],
  transitions: [],
})

export const isSameTransition = (a: Transition, b: Transition) =>
  a.from === b.from && a.symbol === b.symbol && a.to === b.to

export const isAcceptState = (automaton: Automaton, state: StateName) =>
  automaton.acceptStates.includes(state)

export function targetsOf(automaton: Automaton, from: StateName, symbol: string): StateName[] {
  return automaton.transitions
    .filter((transition) => transition.from === from && transition.symbol === symbol)
    .map((transition) => transition.to)
}

export function alphabetOf(automaton: Automaton): string[] {
  const symbols = new Set(automaton.transitions.map((transition) => transition.symbol))
  symbols.delete(EPSILON)
  return [...symbols].sort()
}

export const countMissingTransitions = (automaton: Automaton): number =>
  automaton.kind === 'NFA'
    ? 0
    : automaton.states.length * alphabetOf(automaton).length - automaton.transitions.length

export function nextFreeStateName(automaton: Automaton): StateName {
  let index = 0
  while (automaton.states.includes(`q${index}`)) index++
  return `q${index}`
}

function findNameProblem(automaton: Automaton, name: StateName): string | null {
  if (name.trim() === '') return 'Enter a state name.'
  if (automaton.states.includes(name)) return `${name} already exists. Choose another name.`
  return null
}

export function addState(automaton: Automaton, name: StateName): Result<Automaton> {
  const problem = findNameProblem(automaton, name)
  if (problem) return failure(problem)
  return success({ ...automaton, states: [...automaton.states, name] })
}

export function renameState(
  automaton: Automaton,
  currentName: StateName,
  newName: StateName,
): Result<Automaton> {
  const problem = findNameProblem(automaton, newName)
  if (problem) return failure(problem)

  const renamed = (state: StateName) => (state === currentName ? newName : state)
  return success({
    ...automaton,
    states: automaton.states.map(renamed),
    startState: automaton.startState === null ? null : renamed(automaton.startState),
    acceptStates: automaton.acceptStates.map(renamed),
    transitions: automaton.transitions.map(({ from, symbol, to }) => ({
      from: renamed(from),
      symbol,
      to: renamed(to),
    })),
  })
}

export const removeState = (automaton: Automaton, removed: StateName): Automaton => ({
  ...automaton,
  states: automaton.states.filter((state) => state !== removed),
  startState: automaton.startState === removed ? null : automaton.startState,
  acceptStates: automaton.acceptStates.filter((state) => state !== removed),
  transitions: automaton.transitions.filter(({ from, to }) => from !== removed && to !== removed),
})

export const setStartState = (automaton: Automaton, state: StateName | null): Automaton => ({
  ...automaton,
  startState: state,
})

export const setAccepting = (
  automaton: Automaton,
  state: StateName,
  accepting: boolean,
): Automaton => {
  const otherAcceptStates = automaton.acceptStates.filter((accept) => accept !== state)
  return {
    ...automaton,
    acceptStates: accepting ? [...otherAcceptStates, state] : otherAcceptStates,
  }
}

export function addTransition(automaton: Automaton, transition: Transition): Result<Automaton> {
  const { from, symbol, to } = transition
  for (const state of [from, to]) {
    if (!automaton.states.includes(state)) return failure(`State ${state} does not exist.`)
  }
  if ([...symbol].length !== 1 || symbol.trim() === '') {
    return failure(`"${symbol}" is not a single character. Separate several symbols with commas.`)
  }
  if (automaton.transitions.some((existing) => isSameTransition(existing, transition))) {
    return failure(`${from} already goes to ${to} on ${symbol}.`)
  }
  if (automaton.kind === 'DFA') {
    if (symbol === EPSILON) return failure('A DFA cannot use ε. Switch to NFA to add it.')
    const [existingTarget] = targetsOf(automaton, from, symbol)
    if (existingTarget !== undefined) {
      return failure(
        `${from} already goes to ${existingTarget} on ${symbol}. A DFA allows one target per symbol.`,
      )
    }
  }
  return success({ ...automaton, transitions: [...automaton.transitions, transition] })
}

export const removeTransition = (automaton: Automaton, removed: Transition): Automaton => ({
  ...automaton,
  transitions: automaton.transitions.filter((transition) => !isSameTransition(transition, removed)),
})

export const disconnectStates = (
  automaton: Automaton,
  from: StateName,
  to: StateName,
): Automaton => ({
  ...automaton,
  transitions: automaton.transitions.filter(
    (transition) => transition.from !== from || transition.to !== to,
  ),
})

export function parseSymbols(text: string, kind: AutomatonKind): Result<string[]> {
  if (text.trim() === '') {
    return kind === 'NFA' ? success([EPSILON]) : failure('Enter a symbol, such as 0 or a.')
  }
  const symbols = text
    .split(',')
    .map((symbol) => symbol.trim())
    .filter((symbol) => symbol !== '')
  return symbols.length > 0
    ? success([...new Set(symbols)])
    : failure('Enter a symbol, such as 0 or a.')
}

export function connectStates(
  automaton: Automaton,
  from: StateName,
  symbolText: string,
  to: StateName,
): Result<Automaton> {
  const symbols = parseSymbols(symbolText, automaton.kind)
  if (!symbols.ok) return symbols

  let connected = automaton
  for (const symbol of symbols.value) {
    const added = addTransition(connected, { from, symbol, to })
    if (!added.ok) return added
    connected = added.value
  }
  return success(connected)
}

export function replaceSymbols(
  automaton: Automaton,
  from: StateName,
  symbolText: string,
  to: StateName,
): Result<Automaton> {
  const currentSymbols = automaton.transitions
    .filter((transition) => transition.from === from && transition.to === to)
    .map((transition) => transition.symbol)
  const symbols = parseSymbols(symbolText, automaton.kind)
  if (symbols.ok && symbols.value.join() === currentSymbols.join()) return success(automaton)
  return connectStates(disconnectStates(automaton, from, to), from, symbolText, to)
}

function findDeterminismConflict(automaton: Automaton): string | null {
  for (const { from, symbol } of automaton.transitions) {
    if (symbol === EPSILON) return `${from} has an ε-transition`
    if (targetsOf(automaton, from, symbol).length > 1) {
      return `${from} has more than one target on ${symbol}`
    }
  }
  return null
}

export function changeKind(automaton: Automaton, kind: AutomatonKind): Result<Automaton> {
  if (kind === 'DFA') {
    const conflict = findDeterminismConflict(automaton)
    if (conflict) {
      return failure(
        `This machine cannot be a DFA because ${conflict}. Remove it, or use Clear to start over.`,
      )
    }
  }
  return success({ ...automaton, kind })
}
