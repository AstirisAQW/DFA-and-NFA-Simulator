import type { Transition } from '../domain/automaton'
import type { MachineDocument } from './machineDocument'

export interface ExampleMachine {
  id: string
  title: string
  language: string
  sampleInput: string
  machine: MachineDocument
}

const transitionsFrom = (
  rows: readonly [from: string, symbols: string, to: string][],
): Transition[] =>
  rows.flatMap(([from, symbols, to]) => [...symbols].map((symbol) => ({ from, symbol, to })))

export const secondToLastIsOne: ExampleMachine = {
  id: 'second-to-last-is-one',
  title: 'Second-to-last symbol is 1',
  language: 'Guesses which 1 is second from the end',
  sampleInput: '10110',
  machine: {
    automaton: {
      kind: 'NFA',
      states: ['q0', 'q1', 'q2'],
      startState: 'q0',
      acceptStates: ['q2'],
      transitions: transitionsFrom([
        ['q0', '01', 'q0'],
        ['q0', '1', 'q1'],
        ['q1', '01', 'q2'],
      ]),
    },
    positions: { q0: { x: 0, y: 0 }, q1: { x: 220, y: 0 }, q2: { x: 440, y: 0 } },
  },
}

const evenZeros: ExampleMachine = {
  id: 'even-zeros',
  title: 'Even number of 0s',
  language: 'Two states that swap on every 0',
  sampleInput: '10010',
  machine: {
    automaton: {
      kind: 'DFA',
      states: ['even', 'odd'],
      startState: 'even',
      acceptStates: ['even'],
      transitions: transitionsFrom([
        ['even', '1', 'even'],
        ['even', '0', 'odd'],
        ['odd', '0', 'even'],
        ['odd', '1', 'odd'],
      ]),
    },
    positions: { even: { x: 0, y: 0 }, odd: { x: 260, y: 0 } },
  },
}

const divisibleByThree: ExampleMachine = {
  id: 'divisible-by-three',
  title: 'Binary multiples of 3',
  language: 'Each state is a remainder: r0, r1 or r2',
  sampleInput: '1001',
  machine: {
    automaton: {
      kind: 'DFA',
      states: ['r0', 'r1', 'r2'],
      startState: 'r0',
      acceptStates: ['r0'],
      transitions: transitionsFrom([
        ['r0', '0', 'r0'],
        ['r0', '1', 'r1'],
        ['r1', '0', 'r2'],
        ['r1', '1', 'r0'],
        ['r2', '0', 'r1'],
        ['r2', '1', 'r2'],
      ]),
    },
    positions: { r0: { x: 0, y: 0 }, r1: { x: 220, y: 0 }, r2: { x: 440, y: 0 } },
  },
}

const evenZerosOrEvenOnes: ExampleMachine = {
  id: 'even-zeros-or-even-ones',
  title: 'Even 0s or even 1s',
  language: 'Uses ε to try two machines at once',
  sampleInput: '0010',
  machine: {
    automaton: {
      kind: 'NFA',
      states: ['s', 'a0', 'a1', 'b0', 'b1'],
      startState: 's',
      acceptStates: ['a0', 'b0'],
      transitions: [
        { from: 's', symbol: 'ε', to: 'a0' },
        { from: 's', symbol: 'ε', to: 'b0' },
        ...transitionsFrom([
          ['a0', '1', 'a0'],
          ['a0', '0', 'a1'],
          ['a1', '0', 'a0'],
          ['a1', '1', 'a1'],
          ['b0', '0', 'b0'],
          ['b0', '1', 'b1'],
          ['b1', '1', 'b0'],
          ['b1', '0', 'b1'],
        ]),
      ],
    },
    positions: {
      s: { x: 0, y: 110 },
      a0: { x: 210, y: 0 },
      a1: { x: 430, y: 0 },
      b0: { x: 210, y: 220 },
      b1: { x: 430, y: 220 },
    },
  },
}

export const endsInZeroOneDfa: ExampleMachine = {
  id: 'ends-in-01-dfa',
  title: 'Ends in 01',
  language: 'Remembers how much of 01 it has just read',
  sampleInput: '11001',
  machine: {
    automaton: {
      kind: 'DFA',
      states: ['q0', 'q1', 'q2'],
      startState: 'q0',
      acceptStates: ['q2'],
      transitions: transitionsFrom([
        ['q0', '1', 'q0'],
        ['q0', '0', 'q1'],
        ['q1', '0', 'q1'],
        ['q1', '1', 'q2'],
        ['q2', '0', 'q1'],
        ['q2', '1', 'q0'],
      ]),
    },
    positions: { q0: { x: 0, y: 0 }, q1: { x: 280, y: 0 }, q2: { x: 140, y: 180 } },
  },
}

export const endsInZeroOneNfa: ExampleMachine = {
  id: 'ends-in-01-nfa',
  title: 'Ends in 01',
  language: 'Same language as the DFA, with fewer arrows',
  sampleInput: '11001',
  machine: {
    automaton: {
      kind: 'NFA',
      states: ['q0', 'q1', 'q2'],
      startState: 'q0',
      acceptStates: ['q2'],
      transitions: transitionsFrom([
        ['q0', '01', 'q0'],
        ['q0', '0', 'q1'],
        ['q1', '1', 'q2'],
      ]),
    },
    positions: { q0: { x: 0, y: 0 }, q1: { x: 220, y: 0 }, q2: { x: 440, y: 0 } },
  },
}

const containsOneZeroOne: ExampleMachine = {
  id: 'contains-101',
  title: 'Contains 101',
  language: 'Stays in the accept state once 101 appears',
  sampleInput: '0110100',
  machine: {
    automaton: {
      kind: 'DFA',
      states: ['q0', 'q1', 'q2', 'q3'],
      startState: 'q0',
      acceptStates: ['q3'],
      transitions: transitionsFrom([
        ['q0', '0', 'q0'],
        ['q0', '1', 'q1'],
        ['q1', '1', 'q1'],
        ['q1', '0', 'q2'],
        ['q2', '0', 'q0'],
        ['q2', '1', 'q3'],
        ['q3', '01', 'q3'],
      ]),
    },
    positions: {
      q0: { x: 0, y: 0 },
      q1: { x: 200, y: 0 },
      q2: { x: 400, y: 0 },
      q3: { x: 600, y: 0 },
    },
  },
}

const lettersInOrder: ExampleMachine = {
  id: 'letters-in-order',
  title: 'a*b*c*: letters in order',
  language: 'Uses ε to move on to the next letter',
  sampleInput: 'aabcc',
  machine: {
    automaton: {
      kind: 'NFA',
      states: ['A', 'B', 'C'],
      startState: 'A',
      acceptStates: ['C'],
      transitions: transitionsFrom([
        ['A', 'a', 'A'],
        ['A', 'ε', 'B'],
        ['B', 'b', 'B'],
        ['B', 'ε', 'C'],
        ['C', 'c', 'C'],
      ]),
    },
    positions: { A: { x: 0, y: 0 }, B: { x: 220, y: 0 }, C: { x: 440, y: 0 } },
  },
}

export const exampleMachines: readonly ExampleMachine[] = [
  endsInZeroOneDfa,
  evenZeros,
  containsOneZeroOne,
  divisibleByThree,
  endsInZeroOneNfa,
  secondToLastIsOne,
  lettersInOrder,
  evenZerosOrEvenOnes,
]
