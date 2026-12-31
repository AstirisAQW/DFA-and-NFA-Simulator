import { STATE_RADIUS, BASELINE_SHIFT_PER_FONT_SIZE } from '../../application/diagramLayout'
import type { Verdict } from '../../domain/run'

const VERDICTS: Record<Verdict, { label: string; fill: string }> = {
  accepted: { label: 'Accepted', fill: 'fill-accepted' },
  rejected: { label: 'Rejected', fill: 'fill-rejected' },
}

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const { label, fill } = VERDICTS[verdict]
  return (
    <g transform={`translate(0 ${STATE_RADIUS + 22})`} aria-hidden>
      <rect className={fill} x={-41} y={-12} width={82} height={24} rx={5} />
      <text
        className="fill-white text-[15px] font-strong"
        textAnchor="middle"
        dy={`${BASELINE_SHIFT_PER_FONT_SIZE}em`}
      >
        {label}
      </text>
    </g>
  )
}
