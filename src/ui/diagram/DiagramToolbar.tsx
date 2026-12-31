import { CirclePlus, Maximize, Minus, MousePointer2, MoveRight, Plus } from 'lucide-react'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { HelpPopover } from './HelpPopover'

export type DiagramTool = 'select' | 'add-state' | 'connect'

interface DiagramToolbarProps {
  tool: DiagramTool
  zoom: number
  onChangeTool: (tool: DiagramTool) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
}

const TOOLS = [
  { tool: 'select', label: 'Select', shortcut: 'V', Icon: MousePointer2 },
  { tool: 'add-state', label: 'Add state', shortcut: 'A', Icon: CirclePlus },
  { tool: 'connect', label: 'Connect', shortcut: 'C', Icon: MoveRight },
] as const

export function DiagramToolbar(props: DiagramToolbarProps) {
  return (
    <div className="flex w-20 shrink-0 flex-col justify-between gap-3 overflow-y-auto border-r border-line p-1.5 phone:contents">
      <div
        className="grid gap-1 phone:grid-cols-3 phone:border-b phone:border-line phone:p-1.5"
        role="group"
        aria-label="Diagram tools"
      >
        {TOOLS.map(({ tool, label, shortcut, Icon }) => (
          <Button
            key={tool}
            look="quiet"
            shape="tile"
            title={`${label} (${shortcut})`}
            aria-pressed={props.tool === tool}
            onClick={() => props.onChangeTool(tool)}
          >
            <Icon className="phone:hidden" aria-hidden />
            <span>{label}</span>
          </Button>
        ))}
      </div>
      <div
        className="flex flex-col items-center gap-[2px] phone:order-last phone:flex-row phone:justify-center phone:border-t phone:border-line phone:p-1.5"
        role="group"
        aria-label="View and help"
      >
        <div className="flex flex-col items-center phone:flex-row-reverse">
          <IconButton label="Zoom in" Icon={Plus} look="quiet" onClick={props.onZoomIn} />
          <span className="min-w-12 text-center text-ink-muted tabular-nums">
            {Math.round(props.zoom * 100)}%
          </span>
          <IconButton label="Zoom out" Icon={Minus} look="quiet" onClick={props.onZoomOut} />
        </div>
        <IconButton
          label="Fit the whole machine"
          Icon={Maximize}
          look="quiet"
          onClick={props.onFit}
        />
        <HelpPopover />
      </div>
    </div>
  )
}
