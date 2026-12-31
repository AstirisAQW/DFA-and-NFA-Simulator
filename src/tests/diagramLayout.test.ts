import { describe, expect, it } from 'vitest'
import { createAutomaton } from '../domain/automaton'
import {
  chooseBend,
  EDGE_LABEL,
  groupTransitionsIntoEdges,
  layOutEdges,
  shapeEdge,
  STATE_RADIUS,
  widthOfEdgeLabel,
} from '../application/diagramLayout'

const left = { x: 0, y: 0 }
const right = { x: 200, y: 0 }

describe('diagram layout', () => {
  it('draws one edge for all symbols between the same two states', () => {
    const edges = groupTransitionsIntoEdges([
      { from: 'a', symbol: '0', to: 'b' },
      { from: 'a', symbol: '1', to: 'b' },
      { from: 'b', symbol: '0', to: 'a' },
    ])
    expect(edges.map((edge) => edge.transitions.length)).toEqual([2, 1])
  })

  it('bends opposite edges to opposite sides', () => {
    const bend = chooseBend(left, right, true, [])
    const forward = shapeEdge(left, right, bend).labelPosition.y
    const backward = shapeEdge(right, left, bend).labelPosition.y
    expect(Math.sign(forward)).toBe(-Math.sign(backward))
  })

  it('goes around a state that lies in the way', () => {
    expect(chooseBend(left, right, false, [{ x: 100, y: 0 }])).toBeGreaterThan(34)
    expect(chooseBend(left, right, false, [{ x: 100, y: 200 }])).toBe(0)
  })

  it.each([
    { where: 'above', neighbours: [{ x: 0, y: -170 }] },
    {
      where: 'above and to the left',
      neighbours: [
        { x: 0, y: -170 },
        { x: -200, y: 0 },
      ],
    },
    {
      where: 'on three sides',
      neighbours: [
        { x: 0, y: -170 },
        { x: -200, y: 0 },
        { x: 200, y: 0 },
      ],
    },
  ])('keeps the label of a loop clear of arrows from states $where', ({ neighbours }) => {
    const positions = new Map([['loop', { x: 0, y: 0 }]])
    neighbours.forEach((position, index) => positions.set(`n${index}`, position))
    const automaton = {
      ...createAutomaton('NFA'),
      states: [...positions.keys()],
      transitions: [...positions.keys()].map((from) => ({ from, symbol: '0', to: 'loop' })),
    }
    const edges = layOutEdges(automaton, (state) => positions.get(state)!)
    const loop = edges.find(({ from, to }) => from === to)!.shape.labelPosition
    for (const { from, to, shape } of edges) {
      if (from === to) continue
      const { x, y } = shape.labelPosition
      expect(Math.hypot(x - loop.x, y - loop.y), `arrow from ${from}`).toBeGreaterThan(40)
    }
  })

  it('separates the labels of arrows that cross, and keeps them off the crossing', () => {
    const corners = new Map([
      ['q0', { x: 0, y: 0 }],
      ['q1', { x: 200, y: 0 }],
      ['q4', { x: 0, y: 170 }],
      ['q5', { x: 200, y: 170 }],
    ])
    const automaton = {
      ...createAutomaton('DFA'),
      states: [...corners.keys()],
      transitions: [
        { from: 'q0', symbol: '0', to: 'q5' },
        { from: 'q1', symbol: '1', to: 'q4' },
      ],
    }
    const labels = layOutEdges(automaton, (state) => corners.get(state)!).map(
      ({ shape }) => shape.labelPosition,
    )
    for (const { x, y } of labels) expect(Math.hypot(x - 100, y - 85)).toBeGreaterThan(15)
    const [first, second] = labels
    expect(Math.hypot(first!.x - second!.x, first!.y - second!.y)).toBeGreaterThan(30)
  })

  it('bends the two arrows between a pair of states apart', () => {
    const automaton = {
      ...createAutomaton('DFA'),
      states: ['a', 'b'],
      transitions: [
        { from: 'a', symbol: '0', to: 'b' },
        { from: 'b', symbol: '0', to: 'a' },
      ],
    }
    const edges = layOutEdges(automaton, (state) => (state === 'a' ? left : right))
    for (const { bendAngleInDegrees } of edges) expect(bendAngleInDegrees).toBeGreaterThan(10)
  })

  it.each([
    { arrows: 'one arrow', pairs: ['ab'], target: { x: 150, y: 0 } },
    { arrows: 'a diagonal arrow', pairs: ['ab'], target: { x: 130, y: 60 } },
    { arrows: 'two opposite arrows', pairs: ['ab', 'ba'], target: { x: 200, y: 0 } },
    { arrows: 'arrows and loops', pairs: ['ab', 'ba', 'aa', 'bb'], target: { x: 200, y: 0 } },
  ])(
    'keeps labels with ten symbols clear of states and each other, with $arrows',
    ({ pairs, target }) => {
      const automaton = {
        ...createAutomaton('NFA'),
        states: ['a', 'b'],
        transitions: pairs.flatMap(([from, to]) =>
          [...'0123456789'].map((symbol) => ({ from: from!, symbol, to: to! })),
        ),
      }
      const edges = layOutEdges(automaton, (state) => (state === 'a' ? left : target))
      const arrows = edges.filter(({ from, to }) => from !== to)
      for (const { label, shape } of arrows) {
        const { x, y } = shape.labelPosition
        const halfWidth = widthOfEdgeLabel(label) / 2
        for (const state of [left, target]) {
          const gapX = Math.max(0, Math.abs(state.x - x) - halfWidth)
          const gapY = Math.max(0, Math.abs(state.y - y) - EDGE_LABEL.height / 2)
          expect(Math.hypot(gapX, gapY)).toBeGreaterThan(STATE_RADIUS)
        }
        for (const other of edges) {
          if (other.shape === shape) continue
          expect(Math.abs(other.shape.labelPosition.y - y)).toBeGreaterThan(EDGE_LABEL.height)
        }
      }
    },
  )

  it('leaves a label in the middle of its arrow when nothing is in the way', () => {
    const positions = new Map([
      ['a', left],
      ['b', right],
    ])
    const automaton = {
      ...createAutomaton('DFA'),
      states: ['a', 'b'],
      transitions: [{ from: 'a', symbol: '0', to: 'b' }],
    }
    const [edge] = layOutEdges(automaton, (state) => positions.get(state)!)
    expect(edge!.shape.labelPosition.x).toBeCloseTo(100)
    expect(edge!.shape.labelPosition.y).toBeCloseTo(0)
  })
})
