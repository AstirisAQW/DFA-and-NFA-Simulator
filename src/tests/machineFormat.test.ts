import { describe, expect, it } from 'vitest'
import { exampleMachines } from '../application/exampleMachines'
import { deserializeMachine, serializeMachine } from '../infrastructure/machineFormat'

describe('machine files', () => {
  it.each(exampleMachines)('round-trips "$title"', ({ machine }) => {
    const restored = deserializeMachine(serializeMachine(machine))
    expect(restored.ok && restored.value.positions).toEqual(machine.positions)
    expect(restored.ok && restored.value.automaton).toEqual(machine.automaton)
  })

  it.each(['', '[]', '{"format":"other"}', '{"format":"dfa-nfa-simulator","kind":"DFA"}'])(
    'refuses %j',
    (text) => expect(deserializeMachine(text).ok).toBe(false),
  )

  it.each([
    { damage: 'state', change: { states: ['a', 'b', 7] } },
    {
      damage: 'arrow',
      change: {
        transitions: [
          { from: 'a', symbol: '0', to: 'b' },
          { from: 'a', symbol: 1, to: 'b' },
        ],
      },
    },
  ])('refuses a file with one damaged $damage among good ones', ({ change }) => {
    const file = {
      format: 'dfa-nfa-simulator',
      kind: 'DFA',
      states: ['a', 'b'],
      acceptStates: [],
      transitions: [],
    }
    expect(deserializeMachine(JSON.stringify(file)).ok).toBe(true)
    expect(deserializeMachine(JSON.stringify({ ...file, ...change }))).toEqual({
      ok: false,
      reason: 'This machine file is incomplete or damaged.',
    })
  })

  it('refuses a DFA file with two targets for one symbol', () => {
    const file = JSON.stringify({
      format: 'dfa-nfa-simulator',
      kind: 'DFA',
      states: ['a', 'b'],
      acceptStates: [],
      transitions: [
        { from: 'a', symbol: '0', to: 'a' },
        { from: 'a', symbol: '0', to: 'b' },
      ],
    })
    expect(deserializeMachine(file).ok).toBe(false)
  })
})
