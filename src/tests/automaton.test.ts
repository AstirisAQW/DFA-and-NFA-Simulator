import { describe, expect, it } from 'vitest'
import {
  addState,
  addTransition,
  changeKind,
  connectStates,
  countMissingTransitions,
  createAutomaton,
  EPSILON,
  nextFreeStateName,
  removeState,
  renameState,
  setAccepting,
  setStartState,
  replaceSymbols,
  type Automaton,
} from '../domain/automaton'

const twoStateMachine = (kind: Automaton['kind']): Automaton => ({
  ...createAutomaton(kind),
  states: ['q0', 'q1'],
  startState: 'q0',
  acceptStates: ['q1'],
  transitions: [{ from: 'q0', symbol: '0', to: 'q1' }],
})

describe('states', () => {
  it('rejects empty and duplicate names', () => {
    expect(addState(twoStateMachine('DFA'), '  ').ok).toBe(false)
    expect(addState(twoStateMachine('DFA'), 'q1').ok).toBe(false)
  })

  it('suggests the first unused name', () => {
    expect(nextFreeStateName(removeState(twoStateMachine('DFA'), 'q0'))).toBe('q0')
  })

  it('removes the transitions and roles of a removed state', () => {
    const remaining = removeState(twoStateMachine('DFA'), 'q1')
    expect(remaining.transitions).toEqual([])
    expect(remaining.acceptStates).toEqual([])
    expect(remaining.startState).toBe('q0')
  })

  it('keeps the arrows between other states when a state is removed', () => {
    const loop = { from: 'q0', symbol: '1', to: 'q0' }
    const machine = twoStateMachine('DFA')
    const withLoop = { ...machine, transitions: [...machine.transitions, loop] }
    expect(removeState(withLoop, 'q1').transitions).toEqual([loop])
  })

  it('keeps the start state when it is renamed', () => {
    const renamed = renameState(twoStateMachine('DFA'), 'q0', 'begin')
    expect(renamed).toMatchObject({
      ok: true,
      value: { startState: 'begin', transitions: [{ from: 'begin' }] },
    })
  })

  it('renames a state everywhere it is used', () => {
    const renamed = renameState(twoStateMachine('DFA'), 'q1', 'done')
    expect(renamed).toMatchObject({
      ok: true,
      value: { acceptStates: ['done'], transitions: [{ to: 'done' }] },
    })
  })

  it('keeps a single start state and toggles accept states', () => {
    expect(setStartState(twoStateMachine('DFA'), 'q1').startState).toBe('q1')
    expect(setAccepting(twoStateMachine('DFA'), 'q1', false).acceptStates).toEqual([])
  })
})

describe('transitions', () => {
  it('allows only one target per symbol in a DFA', () => {
    const secondTarget = { from: 'q0', symbol: '0', to: 'q0' }
    expect(addTransition(twoStateMachine('DFA'), secondTarget).ok).toBe(false)
    expect(addTransition(twoStateMachine('NFA'), secondTarget).ok).toBe(true)
  })

  it('turns an NFA into a DFA only when each symbol has one target', () => {
    const machine = twoStateMachine('NFA')
    expect(changeKind(machine, 'DFA')).toMatchObject({ ok: true, value: { kind: 'DFA' } })
    const secondTarget = { from: 'q0', symbol: '0', to: 'q0' }
    const ambiguous = { ...machine, transitions: [...machine.transitions, secondTarget] }
    expect(changeKind(ambiguous, 'DFA').ok).toBe(false)
  })

  it('allows ε only in an NFA', () => {
    expect(connectStates(twoStateMachine('DFA'), 'q0', '', 'q1').ok).toBe(false)
    expect(connectStates(twoStateMachine('NFA'), 'q0', '', 'q1')).toMatchObject({
      ok: true,
      value: { transitions: [{ symbol: '0' }, { symbol: EPSILON }] },
    })
  })

  it('accepts several comma-separated symbols and refuses longer ones', () => {
    expect(connectStates(twoStateMachine('DFA'), 'q1', '0, 1', 'q0')).toMatchObject({
      ok: true,
      value: { transitions: { length: 3 } },
    })
    expect(connectStates(twoStateMachine('DFA'), 'q1', '01', 'q0').ok).toBe(false)
  })

  it('counts the transitions a DFA is missing, but not those of an NFA', () => {
    const connected = (kind: 'DFA' | 'NFA') => {
      const result = replaceSymbols(twoStateMachine(kind), 'q0', '0, 1', 'q1')
      return result.ok ? countMissingTransitions(result.value) : null
    }
    expect(connected('DFA')).toBe(2)
    expect(connected('NFA')).toBe(0)
  })

  it('replaces the symbols of an existing arrow', () => {
    expect(replaceSymbols(twoStateMachine('DFA'), 'q0', '1, a', 'q1')).toMatchObject({
      ok: true,
      value: { transitions: [{ symbol: '1' }, { symbol: 'a' }] },
    })
  })

  it('returns the same machine when the symbols of an arrow stay the same', () => {
    const machine = twoStateMachine('DFA')
    expect(replaceSymbols(machine, 'q0', ' 0 ', 'q1')).toEqual({ ok: true, value: machine })
    const unchanged = replaceSymbols(machine, 'q0', '0', 'q1')
    expect(unchanged.ok && unchanged.value).toBe(machine)
  })

  it('refuses unknown states', () => {
    expect(addTransition(twoStateMachine('NFA'), { from: 'q0', symbol: '1', to: 'q9' }).ok).toBe(
      false,
    )
  })
})

describe('changing kind', () => {
  it('turns any DFA into an NFA', () => {
    expect(changeKind(twoStateMachine('DFA'), 'NFA').ok).toBe(true)
  })

  it('refuses to turn a non-deterministic machine into a DFA', () => {
    const branching = addTransition(twoStateMachine('NFA'), { from: 'q0', symbol: '0', to: 'q0' })
    expect(branching.ok && changeKind(branching.value, 'DFA').ok).toBe(false)
  })
})
