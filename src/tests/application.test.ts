import { describe, expect, it } from 'vitest'
import { alphabetOf } from '../domain/automaton'
import { runAutomaton } from '../domain/run'
import { recordEdit, redoEdit, startHistory, undoEdit } from '../application/editHistory'
import { exampleMachines, secondToLastIsOne } from '../application/exampleMachines'
import { findFreePosition, moveState, renamePlacedState } from '../application/machineDocument'

describe('edit history', () => {
  it('undoes and redoes, and drops the redo steps after a new edit', () => {
    const edited = recordEdit(recordEdit(startHistory('a'), 'b'), 'c')
    const undone = undoEdit(edited)
    expect(undone.present).toBe('b')
    expect(redoEdit(undone).present).toBe('c')
    expect(redoEdit(recordEdit(undone, 'd')).present).toBe('d')
  })
})

describe('machine document', () => {
  it('places new states clear of existing ones', () => {
    const free = findFreePosition(secondToLastIsOne.machine)
    for (const { x, y } of Object.values(secondToLastIsOne.machine.positions)) {
      expect(Math.hypot(free.x - x, free.y - y)).toBeGreaterThanOrEqual(110)
    }
  })

  it('keeps the position of a renamed state', () => {
    const renamed = renamePlacedState(secondToLastIsOne.machine, 'q1', 'guess')
    expect(renamed.ok && renamed.value.positions.guess).toEqual({ x: 220, y: 0 })
  })

  it('returns the same machine for an unchanged name, so history records no edit', () => {
    const { machine } = secondToLastIsOne
    const renamed = renamePlacedState(machine, 'q1', 'q1')
    expect(renamed.ok && renamed.value).toBe(machine)
  })

  it('returns the same machine for a state moved back to its place, so history records no edit', () => {
    const { machine } = secondToLastIsOne
    expect(moveState(machine, 'q1', { x: 220, y: 0 })).toBe(machine)
    expect(moveState(machine, 'q1', { x: 221, y: 0 }).positions.q1).toEqual({ x: 221, y: 0 })
  })
})

describe('example machines', () => {
  const matchesLanguage: Record<string, (input: string) => boolean> = {
    'second-to-last-is-one': (input) => input.at(-2) === '1',
    'even-zeros': (input) => input.split('0').length % 2 === 1,
    'ends-in-01-dfa': (input) => input.endsWith('01'),
    'ends-in-01-nfa': (input) => input.endsWith('01'),
    'contains-101': (input) => input.includes('101'),
    'letters-in-order': (input) => /^a*b*c*$/.test(input),
    'divisible-by-three': (input) => parseInt(input || '0', 2) % 3 === 0,
    'even-zeros-or-even-ones': (input) =>
      input.split('0').length % 2 === 1 || input.split('1').length % 2 === 1,
  }
  const stringsOver = (alphabet: readonly string[], longest: number): string[] => {
    if (longest === 0) return ['']
    const shorter = stringsOver(alphabet, longest - 1)
    return [
      ...new Set([
        ...shorter,
        ...shorter.flatMap((text) => alphabet.map((symbol) => text + symbol)),
      ]),
    ]
  }

  it.each(exampleMachines)('"$title" recognises its language', ({ id, machine }) => {
    for (const input of stringsOver(alphabetOf(machine.automaton), 6)) {
      const verdict = runAutomaton(machine.automaton, input)?.verdict
      expect(verdict, input).toBe(matchesLanguage[id]?.(input) ? 'accepted' : 'rejected')
    }
  })
})
