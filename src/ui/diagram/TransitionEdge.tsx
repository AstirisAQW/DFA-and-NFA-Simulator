import {
  EDGE_LABEL,
  BASELINE_SHIFT_PER_FONT_SIZE,
  widthOfEdgeLabel,
  type EdgeShape,
} from '../../application/diagramLayout'

interface TransitionEdgeProps {
  shape: EdgeShape
  label: string
  description: string
  isSelected: boolean
  isTaken: boolean
  onSelect: () => void
  onEdit: () => void
}

const ACTIVE_LOOK = {
  line: 'stroke-accent stroke-[3.5]',
  labelBox: 'stroke-accent stroke-2',
  labelText: 'fill-accent-strong',
}

const RESTING_LOOK = {
  line: 'stroke-edge stroke-2 group-hover/edge:stroke-[3.5] group-focus-visible/edge:stroke-[3.5]',
  labelBox: 'stroke-control-line',
  labelText: 'fill-ink',
}

export function TransitionEdge(props: TransitionEdgeProps) {
  const isActive = props.isTaken || props.isSelected
  const look = isActive ? ACTIVE_LOOK : RESTING_LOOK
  const labelWidth = widthOfEdgeLabel(props.label)
  return (
    <g
      className="group/edge cursor-pointer outline-none"
      role="button"
      tabIndex={0}
      aria-label={props.description}
      aria-pressed={props.isSelected}
      onPointerDown={(event) => {
        event.stopPropagation()
        props.onSelect()
      }}
      onDoubleClick={props.onEdit}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          props.onSelect()
        }
      }}
    >
      <path className="fill-none stroke-transparent stroke-20" d={props.shape.path} />
      <path
        className={`fill-none ${look.line}`}
        d={props.shape.path}
        markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead)'}
      />
      <g transform={`translate(${props.shape.labelPosition.x} ${props.shape.labelPosition.y})`}>
        <rect
          className={`fill-surface ${look.labelBox}`}
          x={-labelWidth / 2}
          y={-EDGE_LABEL.height / 2}
          width={labelWidth}
          height={EDGE_LABEL.height}
          rx={5}
        />
        <text
          className={`font-notation font-semibold ${look.labelText}`}
          textAnchor="middle"
          dy={`${BASELINE_SHIFT_PER_FONT_SIZE}em`}
          fontSize={EDGE_LABEL.fontSize}
        >
          {props.label}
        </text>
      </g>
    </g>
  )
}
