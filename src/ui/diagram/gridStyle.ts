import type { CSSProperties } from 'react'
import type { DiagramView } from './useDiagramView'

const GRID_SPACING = 28

export const gridStyle = ({ offset, scale }: DiagramView['view']) =>
  ({
    '--grid-spacing': `${GRID_SPACING * scale}px`,
    backgroundPosition: `${offset.x}px ${offset.y}px`,
  }) as CSSProperties
