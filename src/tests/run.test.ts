import { describe, expect, it } from 'vitest'
import { createAutomaton, EPSILON, type Automaton } from '../domain/automaton'
import { explainStep, explainVerdict } from '../domain/explainRun'
import { runAutomaton } from '../domain/run'

const evenZeros: Automaton = {
  kind: 'DFA',
  states: ['even', 'odd'],
  startState: 'even',
  acceptStates: ['even'],
  transitions: [
    { from: 'even', symbol: '0', to: 'odd' },
    { from: 'odd', symbol: '0', to: 'even' },
    { from: 'even', symbol: '1', to: 'even' },
    { from: 'odd', symbol: '1', to: 'odd' },
  ],
}

const zerosThenOnes: Automaton = {
  kind: 'NFA',
  states: ['a', 'b', 'c'],
  startState: 'a',
  acceptStates: ['c'],
  transitions: [
    { from: 'a', symbol: '0', to: 'a' },
    { from: 'a', symbol: EPSILON, to: 'b' },
    { from: 'b', symbol: '1', to: 'b' },
    { from: 'b', symbol: EPSILON, to: 'c' },
    { from: 'c', symbol: EPSILON, to: 'a' },
  ],
}

describe('runAutomaton', () => {
  it.each([
    ['', 'accepted'],
    ['0', 'rejected'],
    ['1001', 'accepted'],
  ])('runs %j on a DFA: %s', (input, verdict) => {
    expect(runAutomaton(evenZeros, input)?.verdict).toBe(verdict)
  })

  it('follows ε-cycles without looping forever', () => {
    const run = runAutomaton(zerosThenOnes, '')
    expect(run?.verdict).toBe('accepted')
    expect(run?.steps.map((step) => step.kind)).toEqual(['start', 'epsilon'])
    expect(run?.steps[1]?.activeStates).toEqual(['a', 'b', 'c'])
  })

  it('tracks every active state of an NFA', () => {
    const run = runAutomaton(zerosThenOnes, '01')
    expect(run?.steps.at(-1)?.activeStates).toEqual(['b', 'c', 'a'])
  })

  it('stops at the symbol that has no transition', () => {
    const run = runAutomaton(evenZeros, '0x0')
    expect(run?.steps).toHaveLength(3)
    expect(run?.verdict).toBe('rejected')
    expect(run && explainVerdict(evenZeros, run)).toContain('No transition on x from odd')
  })

  it('cannot run without a start state', () => {
    expect(runAutomaton(createAutomaton('DFA'), '0')).toBeNull()
  })
})

describe('explanations', () => {
  it('names the states reached', () => {
    const run = runAutomaton(evenZeros, '0')
    expect(run?.steps.map(explainStep)).toEqual(['Start in even.', 'Read 0: now in odd.'])
    expect(run && explainVerdict(evenZeros, run)).toBe(
      'The input ends in odd, not an accept state.',
    )
  })
})
