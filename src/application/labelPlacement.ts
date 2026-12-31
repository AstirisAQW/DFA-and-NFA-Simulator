import type { Point } from './machineDocument'

export interface Curve {
  start: Point
  control: Point
  end: Point
}

export interface Box {
  center: Point
  width: number
  height: number
}

export interface LabelPlace {
  shareAlongCurve: number
  shiftOffCurve: Point
}

export const MIDDLE = 0.5
const ON_CURVE: Point = { x: 0, y: 0 }
export const IN_THE_MIDDLE: LabelPlace = {
  shareAlongCurve: MIDDLE,
  shiftOffCurve: ON_CURVE,
}

const SHARES_FROM_MIDDLE_OUTWARD = [MIDDLE, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]

const DISTANCES_BESIDE_CURVE = Array.from({ length: 15 }, (_, index) => (index + 1) * 12)

const LINE_SAMPLES = Array.from({ length: 21 }, (_, index) => index / 20)

export const pointOnCurve = ({ start, control, end }: Curve, share: number): Point => {
  const rest = 1 - share
  const along = (from: number, via: number, to: number) =>
    rest * rest * from + 2 * rest * share * via + share * share * to
  return { x: along(start.x, control.x, end.x), y: along(start.y, control.y, end.y) }
}

export const pointOfLabel = (
  curve: Curve,
  { shareAlongCurve, shiftOffCurve }: LabelPlace,
): Point => {
  const { x, y } = pointOnCurve(curve, shareAlongCurve)
  return { x: x + shiftOffCurve.x, y: y + shiftOffCurve.y }
}

function placesBesideNearestFirst({ start, end }: Curve): LabelPlace[] {
  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1
  const left = { x: (end.y - start.y) / length, y: (start.x - end.x) / length }
  return DISTANCES_BESIDE_CURVE.flatMap((distance) =>
    SHARES_FROM_MIDDLE_OUTWARD.flatMap((share) =>
      [distance, -distance].map((reach) => ({
        shareAlongCurve: share,
        shiftOffCurve: { x: left.x * reach, y: left.y * reach },
      })),
    ),
  )
}

const overlaps = (a: Box, b: Box) =>
  Math.abs(a.center.x - b.center.x) < (a.width + b.width) / 2 &&
  Math.abs(a.center.y - b.center.y) < (a.height + b.height) / 2

const contains = ({ center, width, height }: Box, { x, y }: Point) =>
  Math.abs(center.x - x) < width / 2 && Math.abs(center.y - y) < height / 2

function boxAround({ start, control, end }: Curve): Box {
  const xs = [start.x, control.x, end.x]
  const ys = [start.y, control.y, end.y]
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)]
  return {
    center: { x: (left + right) / 2, y: (top + bottom) / 2 },
    width: right - left,
    height: bottom - top,
  }
}

const distanceToNearest = ({ center }: Box, others: readonly Box[]) =>
  Math.min(
    ...others.map((other) => Math.hypot(center.x - other.center.x, center.y - other.center.y)),
  )

interface LabelledCurve {
  curve: Curve
  width: number
  height: number
}

export function placeLabels(
  labelled: readonly LabelledCurve[],
  fixedLabels: readonly Box[],
  states: readonly Box[],
  loops: readonly Box[],
  roomForArrowhead: number,
): LabelPlace[] {
  const placed = [...fixedLabels]
  const roomyStates = states.map(({ center, width, height }) => ({
    center,
    width: width + roomForArrowhead * 2,
    height: height + roomForArrowhead * 2,
  }))
  const lines = labelled.map(({ curve }) => ({
    surroundings: boxAround(curve),
    points: LINE_SAMPLES.map((share) => pointOnCurve(curve, share)),
  }))

  return labelled.map(({ curve, width, height }, index) => {
    const spotAt = (place: LabelPlace) => ({
      place,
      box: { center: pointOfLabel(curve, place), width, height },
    })
    const spots = SHARES_FROM_MIDDLE_OUTWARD.map((share) =>
      spotAt({ shareAlongCurve: share, shiftOffCurve: ON_CURVE }),
    )
    const avoidsLabels = ({ box }: { box: Box }) => !placed.some((label) => overlaps(box, label))
    const avoidsStates = ({ box }: { box: Box }) =>
      !roomyStates.some((state) => overlaps(box, state))
    const isCovered = ({ box }: { box: Box }) => states.some((state) => overlaps(box, state))
    const avoidsLines = ({ box }: { box: Box }) =>
      !lines.some(
        ({ surroundings, points }, other) =>
          other !== index &&
          overlaps(box, surroundings) &&
          points.some((point) => contains(box, point)),
      )

    const isVisible = (spot: (typeof spots)[number]) => avoidsLabels(spot) && avoidsStates(spot)
    const findBeside = () => {
      const visible = placesBesideNearestFirst(curve)
        .map(spotAt)
        .filter((spot) => isVisible(spot) && !loops.some((loop) => overlaps(spot.box, loop)))
      return visible.find(avoidsLines) ?? visible[0]
    }
    const leastCrowded = () =>
      spots.reduce((best, spot) =>
        distanceToNearest(spot.box, placed) > distanceToNearest(best.box, placed) ? spot : best,
      )
    const chosen =
      spots.find((spot) => isVisible(spot) && avoidsLines(spot)) ??
      spots.find(isVisible) ??
      spots.find((spot) => avoidsLabels(spot) && !isCovered(spot)) ??
      findBeside() ??
      spots.find(avoidsLabels) ??
      leastCrowded()
    placed.push(chosen.box)
    return chosen.place
  })
}
