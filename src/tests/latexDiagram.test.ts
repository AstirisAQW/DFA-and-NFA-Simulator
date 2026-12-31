import { describe, expect, it } from 'vitest'
import { exampleMachines } from '../application/exampleMachines'
import type { MachineDocument } from '../application/machineDocument'
import { toLatexDocument } from '../infrastructure/latexDiagram'

const machineWith = (states: string[], symbols: string[]): MachineDocument => ({
  automaton: {
    kind: 'NFA',
    states,
    startState: states[0] ?? null,
    acceptStates: states.slice(-1),
    transitions: symbols.map((symbol) => ({ from: states[0]!, symbol, to: states.at(-1)! })),
  },
  positions: Object.fromEntries(states.map((state, index) => [state, { x: index * 136, y: 68 }])),
})

describe('LaTeX export', () => {
  it('draws states, roles, positions and transitions', () => {
    const latex = toLatexDocument(machineWith(['q0', 'q1'], ['0', '1']))
    expect(latex).toContain('\\node[state, initial] (q0) at (0, -1) {$q_{0}$};')
    expect(latex).toContain('\\node[state, accepting] (q1) at (2, -1) {$q_{1}$};')
    expect(latex).toContain('(q0) edge node {0, 1} (q1);')
  })

  it('moves a label that is too long to fit off its arrow', () => {
    const latex = toLatexDocument(machineWith(['q0', 'q1'], [...'0123456789']))
    expect(latex).toMatch(/\(q0\) edge node\[yshift=[\d.]+cm\] \{0, 1, 2/)
  })

  it('escapes special characters in names and symbols', () => {
    const latex = toLatexDocument(machineWith(['a_b, (1)', 'end'], ['#', 'ε', '\\']))
    expect(latex).toContain('(state-0) at (0, -1) {a\\_b, (1)};')
    expect(latex).toContain('{\\#, $\\varepsilon$, \\textbackslash{}} (end);')
  })

  it('writes the empty set and common Greek letters as commands pdflatex knows', () => {
    const latex = toLatexDocument(machineWith(['∅', 'λ1'], ['Σ']))
    expect(latex).toContain('{$\\emptyset$};')
    expect(latex).toContain('{$\\lambda$1};')
    expect(latex).toContain('node {$\\Sigma$}')
  })

  it('sets single letters as math, like numbered names', () => {
    expect(toLatexDocument(machineWith(['s'], []))).toContain('{$s$};')
  })

  it('leaves out the path when there are no transitions', () => {
    expect(toLatexDocument(machineWith(['q0'], []))).not.toContain('\\path')
  })

  it.each(exampleMachines)('writes every state and arrow of "$title"', ({ machine }) => {
    const latex = toLatexDocument(machine)
    const { states, transitions } = machine.automaton
    const arrows = new Set(transitions.map(({ from, to }) => `${from}>${to}`))
    expect(latex.match(/\\node\[state/g)).toHaveLength(states.length)
    expect(latex.match(/ edge/g)).toHaveLength(arrows.size)
    expect(latex.split('{').length).toBe(latex.split('}').length)
  })
})
