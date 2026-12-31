import type { Automaton, StateName, Transition } from '../domain/automaton'
import {
  IN_THE_MIDDLE,
  placeLabels,
  pointOfLabel,
  type Box,
  type Curve,
  type LabelPlace,
} from './labelPlacement'
import type { Point } from './machineDocument'

export const STATE_RADIUS = 34
export const START_ARROW_LENGTH = 46
export const ACCEPT_RING_RADIUS = STATE_RADIUS - 7
export const ARROWHEAD = { length: 11, halfWidth: 5 }

export const BASELINE_SHIFT_PER_FONT_SIZE = 0.34

const BEND_OF_OPPOSING_EDGES = 60
const LOOP_HEIGHT = 74
const LOOP_HALF_ANGLE = 0.42
const LOOP_CLEARANCE_ANGLE = 0.7

export const EDGE_LABEL = { fontSize: 16, height: 26, padding: 8, monospaceCharacterWidth: 10 }

export const widthOfEdgeLabel = (label: string) =>
  [...label].length * EDGE_LABEL.monospaceCharacterWidth + EDGE_LABEL.padding * 2

const LABEL_GAP = 4

const sizeOfLabel = (label: string) => ({
  width: widthOfEdgeLabel(label) + LABEL_GAP,
  height: EDGE_LABEL.height + LABEL_GAP,
})

const SIZE_OF_STATE = { width: STATE_RADIUS * 2, height: STATE_RADIUS * 2 }

export interface DiagramEdge {
  from: StateName
  to: StateName
  transitions: readonly Transition[]
}

export interface EdgeShape {
  path: string
  labelPosition: Point
  end: Point
  endAngle: number
}

export interface LaidOutEdge extends DiagramEdge {
  label: string
  loopSide: LoopSide | null
  bendAngleInDegrees: number
  labelPlace: LabelPlace
  shape: EdgeShape
}

export function groupTransitionsIntoEdges(transitions: readonly Transition[]): DiagramEdge[] {
  const edges = new Map<string, Transition[]>()
  for (const transition of transitions) {
    const id = JSON.stringify([transition.from, transition.to])
    edges.set(id, [...(edges.get(id) ?? []), transition])
  }
  return [...edges.values()].map((grouped) => ({
    from: grouped[0]!.from,
    to: grouped[0]!.to,
    transitions: grouped,
  }))
}

const offsetFrom = (origin: Point, angle: number, distance: number): Point => ({
  x: origin.x + Math.cos(angle) * distance,
  y: origin.y + Math.sin(angle) * distance,
})

const angleBetween = (from: Point, to: Point) => Math.atan2(to.y - from.y, to.x - from.x)

const asCoordinates = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`

export type LoopSide = 'above' | 'left' | 'right' | 'below'

const ANGLE_OF_SIDE: Record<LoopSide, number> = {
  above: -Math.PI / 2,
  left: Math.PI,
  right: 0,
  below: Math.PI / 2,
}

const LOOP_SIDES_BY_PREFERENCE: readonly LoopSide[] = ['above', 'left', 'right', 'below']

const angleApart = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

export const chooseLoopSide = (anglesInUse: readonly number[]): LoopSide =>
  LOOP_SIDES_BY_PREFERENCE.find((side) =>
    anglesInUse.every((angle) => angleApart(angle, ANGLE_OF_SIDE[side]) > LOOP_CLEARANCE_ANGLE),
  ) ?? 'above'

export function shapeSelfLoop(center: Point, side: LoopSide, label: string): EdgeShape {
  const outward = ANGLE_OF_SIDE[side]
  const leave = offsetFrom(center, outward - LOOP_HALF_ANGLE, STATE_RADIUS)
  const enter = offsetFrom(center, outward + LOOP_HALF_ANGLE, STATE_RADIUS)
  const leaveControl = offsetFrom(center, outward - LOOP_HALF_ANGLE, STATE_RADIUS + LOOP_HEIGHT)
  const enterControl = offsetFrom(center, outward + LOOP_HALF_ANGLE, STATE_RADIUS + LOOP_HEIGHT)
  const isSideways = side === 'left' || side === 'right'
  const labelReach = (isSideways ? widthOfEdgeLabel(label) : EDGE_LABEL.height) / 2 + 1
  return {
    path: `M ${asCoordinates(leave)} C ${asCoordinates(leaveControl)}, ${asCoordinates(enterControl)}, ${asCoordinates(enter)}`,
    labelPosition: offsetFrom(center, outward, STATE_RADIUS + LOOP_HEIGHT * 0.65 + labelReach),
    end: enter,
    endAngle: angleBetween(enterControl, enter),
  }
}

const boxOfLoop = (center: Point, side: LoopSide): Box => ({
  center: offsetFrom(center, ANGLE_OF_SIDE[side], STATE_RADIUS + LOOP_HEIGHT / 2),
  width: LOOP_HEIGHT,
  height: LOOP_HEIGHT,
})

const distanceToSegment = (point: Point, start: Point, end: Point): number => {
  const lengthSquared = (end.x - start.x) ** 2 + (end.y - start.y) ** 2 || 1
  const projection =
    ((point.x - start.x) * (end.x - start.x) + (point.y - start.y) * (end.y - start.y)) /
    lengthSquared
  const along = Math.max(0, Math.min(1, projection))
  return Math.hypot(
    point.x - (start.x + along * (end.x - start.x)),
    point.y - (start.y + along * (end.y - start.y)),
  )
}

export function chooseBend(
  from: Point,
  to: Point,
  hasOppositeEdge: boolean,
  otherStates: readonly Point[],
): number {
  const passesThroughState = otherStates.some(
    (state) => distanceToSegment(state, from, to) < STATE_RADIUS + 8,
  )
  if (passesThroughState) return STATE_RADIUS * 3.4
  return hasOppositeEdge ? BEND_OF_OPPOSING_EDGES : 0
}

function controlPointOf(from: Point, to: Point, bend: number): Point {
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  return offsetFrom(middle, angleBetween(from, to) - Math.PI / 2, bend)
}

function curveBetween(from: Point, to: Point, bend: number): Curve {
  const control = controlPointOf(from, to, bend)
  return {
    start: offsetFrom(from, angleBetween(from, control), STATE_RADIUS),
    control,
    end: offsetFrom(to, angleBetween(to, control), STATE_RADIUS),
  }
}

export function shapeEdge(
  from: Point,
  to: Point,
  bend: number,
  labelPlace = IN_THE_MIDDLE,
): EdgeShape {
  const curve = curveBetween(from, to, bend)
  const { start, control, end } = curve
  return {
    path: `M ${asCoordinates(start)} Q ${asCoordinates(control)}, ${asCoordinates(end)}`,
    labelPosition: pointOfLabel(curve, labelPlace),
    end,
    endAngle: angleBetween(control, end),
  }
}

export function layOutEdges(
  automaton: Automaton,
  positionOfState: (state: StateName) => Point,
): LaidOutEdge[] {
  const edges = groupTransitionsIntoEdges(automaton.transitions)

  const bendOf = ({ from, to }: DiagramEdge) => {
    const hasOppositeEdge = edges.some((other) => other.from === to && other.to === from)
    const otherStates = automaton.states
      .filter((state) => state !== from && state !== to)
      .map(positionOfState)
    return chooseBend(positionOfState(from), positionOfState(to), hasOppositeEdge, otherStates)
  }

  const loopSideOf = (state: StateName) => {
    const center = positionOfState(state)
    const anglesInUse = edges
      .filter(({ from, to }) => from !== to && (from === state || to === state))
      .map((edge) => {
        const control = controlPointOf(
          positionOfState(edge.from),
          positionOfState(edge.to),
          bendOf(edge),
        )
        return angleBetween(center, control)
      })
    if (automaton.startState === state) anglesInUse.push(ANGLE_OF_SIDE.left)
    return chooseLoopSide(anglesInUse)
  }

  const labelOf = (edge: DiagramEdge) => edge.transitions.map(({ symbol }) => symbol).join(', ')

  const loops = edges
    .filter(({ from, to }) => from === to)
    .map((edge) => {
      const label = labelOf(edge)
      const loopSide = loopSideOf(edge.from)
      const shape = shapeSelfLoop(positionOfState(edge.from), loopSide, label)
      return { ...edge, label, loopSide, bendAngleInDegrees: 0, labelPlace: IN_THE_MIDDLE, shape }
    })

  const arrows = edges
    .filter(({ from, to }) => from !== to)
    .map((edge) => ({
      ...edge,
      label: labelOf(edge),
      start: positionOfState(edge.from),
      end: positionOfState(edge.to),
      bend: bendOf(edge),
    }))

  const labelPlaces = placeLabels(
    arrows.map(({ label, start, end, bend }) => ({
      curve: curveBetween(start, end, bend),
      ...sizeOfLabel(label),
    })),
    loops.map(({ label, shape }) => ({ center: shape.labelPosition, ...sizeOfLabel(label) })),
    automaton.states.map((state) => ({ center: positionOfState(state), ...SIZE_OF_STATE })),
    loops.map(({ from, loopSide }) => boxOfLoop(positionOfState(from), loopSide)),
    ARROWHEAD.length,
  )

  return [
    ...loops,
    ...arrows.map(({ start, end, bend, ...edge }, index) => {
      const labelPlace = labelPlaces[index]!
      const halfDistance = Math.hypot(end.x - start.x, end.y - start.y) / 2
      return {
        ...edge,
        loopSide: null,
        bendAngleInDegrees: (Math.atan2(bend, halfDistance) * 180) / Math.PI,
        labelPlace,
        shape: shapeEdge(start, end, bend, labelPlace),
      }
    }),
  ]
}
