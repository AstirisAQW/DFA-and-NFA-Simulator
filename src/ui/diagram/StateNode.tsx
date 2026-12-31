import type { KeyboardEvent, PointerEvent } from 'react'
import type { Point } from '../../application/machineDocument'
import { fitStateLabel } from '../../application/stateLabel'
import type { StateName } from '../../domain/automaton'
import type { Verdict } from '../../domain/run'
import {
  ACCEPT_RING_RADIUS,
  START_ARROW_LENGTH,
  STATE_RADIUS,
  BASELINE_SHIFT_PER_FONT_SIZE,
} from '../../application/diagramLayout'
import { VerdictBadge } from './VerdictBadge'

interface StateNodeProps {
  name: StateName
  position: Point
  isStart: boolean
  isAccept: boolean
  isSelected: boolean
  isCurrent: boolean
  isConnecting: boolean
  verdict: Verdict | null
  onPointerDown: (event: PointerEvent) => void
  onHandlePointerDown: (event: PointerEvent) => void
  onSelect: () => void
  onNudge: (movement: Point, isKeyHeld: boolean) => void
}

const NUDGE_DISTANCE = 10

const NUDGE_BY_KEY: Record<string, Point> = {
  ArrowLeft: { x: -NUDGE_DISTANCE, y: 0 },
  ArrowRight: { x: NUDGE_DISTANCE, y: 0 },
  ArrowUp: { x: 0, y: -NUDGE_DISTANCE },
  ArrowDown: { x: 0, y: NUDGE_DISTANCE },
}

const VERDICT_LOOKS: Record<Verdict, StateLook> = {
  accepted: {
    body: 'fill-node-accepted stroke-accepted stroke-4',
    glow: 'fill-accepted',
    ring: 'stroke-ink',
    label: 'fill-ink',
  },
  rejected: {
    body: 'fill-node-rejected stroke-rejected stroke-4',
    glow: 'fill-rejected',
    ring: 'stroke-ink',
    label: 'fill-ink',
  },
}

interface StateLook {
  body: string
  glow: string
  ring: string
  label: string
}

function lookOf(isCurrent: boolean, isHighlighted: boolean, verdict: Verdict | null): StateLook {
  if (verdict) return VERDICT_LOOKS[verdict]
  const outline = isHighlighted ? 'stroke-[3.5]' : 'stroke-2 group-hover/state:stroke-3'
  if (isCurrent) {
    return {
      body: `fill-accent stroke-accent ${outline}`,
      glow: 'fill-accent',
      ring: 'stroke-white',
      label: 'fill-white',
    }
  }
  return {
    body: `fill-surface ${isHighlighted ? 'stroke-accent' : 'stroke-ink'} ${outline}`,
    glow: 'fill-accent',
    ring: 'stroke-ink',
    label: 'fill-ink',
  }
}

export function StateNode(props: StateNodeProps) {
  const { text, fontSize } = fitStateLabel(props.name)
  const decidesVerdict = props.isCurrent && (props.isAccept || props.verdict === 'rejected')
  const shownVerdict = decidesVerdict ? props.verdict : null
  const isHighlighted = props.isSelected || props.isConnecting
  const look = lookOf(props.isCurrent, isHighlighted, shownVerdict)
  const description = [
    `State ${props.name}`,
    props.isStart && 'start',
    props.isAccept && 'accept',
    props.isCurrent && 'current',
    shownVerdict,
  ]
    .filter(Boolean)
    .join(', ')

  const handleKeyDown = (event: KeyboardEvent) => {
    const movement = NUDGE_BY_KEY[event.key]
    if (movement) {
      event.preventDefault()
      props.onNudge(movement, event.repeat)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      props.onSelect()
    }
  }

  return (
    <g
      className="group/state cursor-pointer outline-none group-data-[tool=connect]/diagram:cursor-crosshair"
      transform={`translate(${props.position.x} ${props.position.y})`}
      role="button"
      tabIndex={0}
      aria-label={description}
      aria-pressed={props.isSelected}
      data-current={props.isCurrent}
      onPointerDown={props.onPointerDown}
      onKeyDown={handleKeyDown}
    >
      <title>{`${props.name}: drag to move, double-click to rename`}</title>
      <circle
        className="fill-none stroke-transparent stroke-[2.5] group-focus-visible/state:stroke-accent"
        r={STATE_RADIUS + 6}
      />
      {props.isCurrent && <circle className={`opacity-22 ${look.glow}`} r={STATE_RADIUS + 9} />}
      {props.isStart && (
        <path
          className="fill-none stroke-edge stroke-2"
          d={`M ${-STATE_RADIUS - START_ARROW_LENGTH} 0 H ${-STATE_RADIUS}`}
          markerEnd="url(#arrowhead)"
        />
      )}
      <circle className={`transition-[fill] duration-180 ease-out ${look.body}`} r={STATE_RADIUS} />
      {props.isAccept && (
        <circle className={`fill-none stroke-2 ${look.ring}`} r={ACCEPT_RING_RADIUS} />
      )}
      <text
        className={`font-semibold ${look.label}`}
        textAnchor="middle"
        dy={`${BASELINE_SHIFT_PER_FONT_SIZE}em`}
        fontSize={fontSize}
      >
        {text}
      </text>
      <g
        className={`cursor-crosshair transition-opacity duration-150 ease-out group-hover/state:opacity-100 group-focus-visible/state:opacity-100 group-data-[tool=connect]/diagram:hidden ${isHighlighted ? 'opacity-100' : 'opacity-0'}`}
        transform={`translate(${STATE_RADIUS} 0)`}
        onPointerDown={props.onHandlePointerDown}
      >
        <title>Drag to connect</title>
        <circle className="fill-transparent" cx={5} r={15} />
        <circle className="fill-accent stroke-surface stroke-[2.5]" r={7} />
      </g>
      {shownVerdict && <VerdictBadge verdict={shownVerdict} />}
    </g>
  )
}
