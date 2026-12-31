import type { CSSProperties } from 'react'
import type { Point } from '../../application/machineDocument'

export const anchorStyle = ({ x, y }: Point) =>
  ({ '--anchor-x': `${x}px`, '--anchor-y': `${y}px` }) as CSSProperties
