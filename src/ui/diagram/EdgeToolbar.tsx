import { Pencil, Trash2 } from 'lucide-react'
import type { Point } from '../../application/machineDocument'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { FLOATING } from '../surfaces'
import { anchorStyle } from './anchorStyle'
import type { Connection } from './useDiagramGestures'

interface EdgeToolbarProps {
  connection: Connection
  anchor: Point
  onEdit: () => void
  onRemove: () => void
}

export function EdgeToolbar({ connection, anchor, onEdit, onRemove }: EdgeToolbarProps) {
  const name = `${connection.from} to ${connection.to}`
  return (
    <div
      className={`absolute flex max-w-[calc(100%_-_1.5rem)] p-[3px] toolbar-below-anchor [--half-width:5.5rem] ${FLOATING}`}
      role="group"
      aria-label={`Edit arrow from ${name}`}
      style={anchorStyle(anchor)}
    >
      <Button look="quiet" onClick={onEdit}>
        <Pencil aria-hidden />
        Edit symbols
      </Button>
      <IconButton
        look="quietDanger"
        className="ml-2"
        label={`Delete arrow from ${name}`}
        Icon={Trash2}
        title="Delete arrow"
        onClick={onRemove}
      />
    </div>
  )
}
