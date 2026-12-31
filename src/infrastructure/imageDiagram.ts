import { boundsAround } from '../application/bounds'
import {
  ACCEPT_RING_RADIUS,
  ARROWHEAD,
  EDGE_LABEL,
  layOutEdges,
  STATE_RADIUS,
  START_ARROW_LENGTH,
  BASELINE_SHIFT_PER_FONT_SIZE,
  type EdgeShape,
  type LaidOutEdge,
  widthOfEdgeLabel,
} from '../application/diagramLayout'
import { positionOf, type MachineDocument, type Point } from '../application/machineDocument'
import { fitStateLabel } from '../application/stateLabel'
import { isAcceptState } from '../domain/automaton'

export interface ImageTheme {
  ink: string
  edge: string
  labelBorder: string
  background: string
  interfaceFont: string
  notationFont: string
}

const MARGIN = 24
const PREFERRED_SCALE = 3
const LONGEST_SIDE = 8000

const labelFontOf = (theme: ImageTheme) => `600 ${EDGE_LABEL.fontSize}px ${theme.notationFont}`

const nameFontOf = (theme: ImageTheme, fontSize: number) =>
  `600 ${fontSize}px ${theme.interfaceFont}`

function measureBounds(machine: MachineDocument, edges: readonly LaidOutEdge[]) {
  const { states, startState } = machine.automaton
  const boxes = [
    ...states.map((state) => {
      const { x, y } = positionOf(machine, state)
      const spaceOnLeft = STATE_RADIUS + (state === startState ? START_ARROW_LENGTH : 0)
      return {
        left: x - spaceOnLeft,
        right: x + STATE_RADIUS,
        top: y - STATE_RADIUS,
        bottom: y + STATE_RADIUS,
      }
    }),
    ...edges.map(({ label, shape: { labelPosition } }) => {
      const halfWidth = widthOfEdgeLabel(label) / 2
      return {
        left: labelPosition.x - halfWidth,
        right: labelPosition.x + halfWidth,
        top: labelPosition.y - EDGE_LABEL.height / 2,
        bottom: labelPosition.y + EDGE_LABEL.height / 2,
      }
    }),
  ]
  const { left, right, top, bottom } = boundsAround(boxes)
  return {
    left: left - MARGIN,
    top: top - MARGIN,
    width: right - left + MARGIN * 2,
    height: bottom - top + MARGIN * 2,
  }
}

function drawArrow(
  context: CanvasRenderingContext2D,
  shape: Pick<EdgeShape, 'path' | 'end' | 'endAngle'>,
) {
  context.stroke(new Path2D(shape.path))
  context.save()
  context.translate(shape.end.x, shape.end.y)
  context.rotate(shape.endAngle)
  context.beginPath()
  context.moveTo(-ARROWHEAD.length, -ARROWHEAD.halfWidth)
  context.lineTo(0, 0)
  context.lineTo(-ARROWHEAD.length, ARROWHEAD.halfWidth)
  context.fill()
  context.restore()
}

function drawStartArrow(context: CanvasRenderingContext2D, { x, y }: Point) {
  const end = { x: x - STATE_RADIUS, y }
  drawArrow(context, {
    path: `M ${end.x - START_ARROW_LENGTH} ${y} H ${end.x}`,
    end,
    endAngle: 0,
  })
}

function drawCenteredText(
  context: CanvasRenderingContext2D,
  text: string,
  { x, y }: Point,
  size: number,
) {
  context.fillText(text, x, y + size * BASELINE_SHIFT_PER_FONT_SIZE)
}

function drawEdgeLabel(
  context: CanvasRenderingContext2D,
  label: string,
  position: Point,
  theme: ImageTheme,
) {
  const width = widthOfEdgeLabel(label)
  const { height, fontSize } = EDGE_LABEL
  context.beginPath()
  context.roundRect(position.x - width / 2, position.y - height / 2, width, height, 5)
  context.fillStyle = theme.background
  context.fill()
  context.strokeStyle = theme.labelBorder
  context.lineWidth = 1
  context.stroke()
  context.fillStyle = theme.ink
  drawCenteredText(context, label, position, fontSize)
}

function drawCircle(context: CanvasRenderingContext2D, { x, y }: Point, radius: number) {
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
}

export function drawWholeDiagram(machine: MachineDocument, theme: ImageTheme): HTMLCanvasElement {
  const { automaton } = machine
  const edges = layOutEdges(automaton, (state) => positionOf(machine, state))
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  const bounds = measureBounds(machine, edges)
  const scale = Math.min(PREFERRED_SCALE, LONGEST_SIDE / Math.max(bounds.width, bounds.height))

  canvas.width = Math.ceil(bounds.width * scale)
  canvas.height = Math.ceil(bounds.height * scale)
  context.fillStyle = theme.background
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.scale(scale, scale)
  context.translate(-bounds.left, -bounds.top)
  context.textAlign = 'center'
  context.lineWidth = 2

  context.strokeStyle = theme.edge
  context.fillStyle = theme.edge
  for (const { shape } of edges) drawArrow(context, shape)
  if (automaton.startState !== null) {
    drawStartArrow(context, positionOf(machine, automaton.startState))
  }

  context.font = labelFontOf(theme)
  for (const { label, shape } of edges) {
    drawEdgeLabel(context, label, shape.labelPosition, theme)
  }

  context.lineWidth = 2
  context.strokeStyle = theme.ink
  for (const state of automaton.states) {
    const position = positionOf(machine, state)
    const isAccept = isAcceptState(automaton, state)
    const { text, fontSize } = fitStateLabel(state)
    drawCircle(context, position, STATE_RADIUS)
    context.fillStyle = theme.background
    context.fill()
    context.stroke()
    if (isAccept) {
      drawCircle(context, position, ACCEPT_RING_RADIUS)
      context.stroke()
    }
    context.fillStyle = theme.ink
    context.font = nameFontOf(theme, fontSize)
    drawCenteredText(context, text, position, fontSize)
  }
  return canvas
}

export async function loadFontsUsedInImage(machine: MachineDocument, theme: ImageTheme) {
  const names = machine.automaton.states.map((state) => fitStateLabel(state).text).join('')
  const symbols = machine.automaton.transitions.map(({ symbol }) => symbol).join('')
  await Promise.all([
    document.fonts.load(nameFontOf(theme, EDGE_LABEL.fontSize), names),
    document.fonts.load(labelFontOf(theme), `${symbols}, `),
  ])
}
