import { useCallback, useEffect, useRef, useState } from 'react'
import { boundsAround } from '../../application/bounds'
import type { Point } from '../../application/machineDocument'

interface View {
  offset: Point
  scale: number
}

const MINIMUM_SCALE = 0.3
const MAXIMUM_SCALE = 2.5
const LARGEST_FITTED_SCALE = 1.5
const SPACE_AROUND = { left: 100, right: 70, top: 150, bottom: 80 }
const SPACE_AROUND_LABEL = { x: 50, y: 30 }
const MARGIN_BESIDE_LABEL = 10

const clampScale = (scale: number) => Math.min(MAXIMUM_SCALE, Math.max(MINIMUM_SCALE, scale))

interface LabelArea extends Point {
  width: number
}

interface Area extends Point {
  width: number
  height: number
}

const centerOf = ({ x, y, width, height }: Area): Point => ({ x: x + width / 2, y: y + height / 2 })

function fitView(points: readonly Point[], labels: readonly LabelArea[], area: Area): View {
  if (points.length === 0) return { offset: centerOf(area), scale: 1 }
  const boxes = [
    ...points.map(({ x, y }) => ({
      left: x - SPACE_AROUND.left,
      right: x + SPACE_AROUND.right,
      top: y - SPACE_AROUND.top,
      bottom: y + SPACE_AROUND.bottom,
    })),
    ...labels.map(({ x, y, width }) => {
      const reach = Math.max(SPACE_AROUND_LABEL.x, width / 2 + MARGIN_BESIDE_LABEL)
      return {
        left: x - reach,
        right: x + reach,
        top: y - SPACE_AROUND_LABEL.y,
        bottom: y + SPACE_AROUND_LABEL.y,
      }
    }),
  ]
  const { left, right, top, bottom } = boundsAround(boxes)
  const contentWidth = right - left
  const contentHeight = bottom - top
  const scale = clampScale(
    Math.min(area.width / contentWidth, area.height / contentHeight, LARGEST_FITTED_SCALE),
  )
  return {
    scale,
    offset: {
      x: area.x + (area.width - contentWidth * scale) / 2 - left * scale,
      y: area.y + (area.height - contentHeight * scale) / 2 - top * scale,
    },
  }
}

export function useDiagramView(
  points: readonly Point[],
  findLabels: () => readonly LabelArea[],
  openedCount: number,
) {
  const canvas = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>({ offset: { x: 0, y: 0 }, scale: 1 })
  const latest = useRef({ points, findLabels, view })
  latest.current = { points, findLabels, view }
  const pointCount = useRef(points.length)
  const keepsViewForNextState = useRef(false)

  const measureCanvas = useCallback((): Area | null => {
    if (!canvas.current) return null
    const { width, height } = canvas.current.getBoundingClientRect()
    return { x: 0, y: 0, width, height }
  }, [])

  const fit = useCallback(() => {
    const area = measureCanvas()
    if (area) setView(fitView(latest.current.points, latest.current.findLabels(), area))
  }, [measureCanvas])

  useEffect(fit, [fit, openedCount])

  useEffect(() => {
    const observer = new ResizeObserver(fit)
    if (canvas.current) observer.observe(canvas.current)
    return () => observer.disconnect()
  }, [fit])

  useEffect(
    function fitWhenNewStateIsOutOfView() {
      const newest = latest.current.points.at(-1)
      const wasAdded = points.length > pointCount.current
      const wasPlacedInView = keepsViewForNextState.current
      pointCount.current = points.length
      keepsViewForNextState.current = false
      const area = measureCanvas()
      if (!newest || !area || !wasAdded || wasPlacedInView) return
      const { offset, scale } = latest.current.view
      const x = newest.x * scale + offset.x
      const y = newest.y * scale + offset.y
      const isOutside =
        x < area.x || y < area.y || x > area.x + area.width || y > area.y + area.height
      if (isOutside) fit()
    },
    [fit, measureCanvas, points.length],
  )

  const keepViewForNextState = () => {
    keepsViewForNextState.current = true
  }

  const zoomAround = useCallback((anchor: Point, factor: number) => {
    setView((current) => {
      const scale = clampScale(current.scale * factor)
      const ratio = scale / current.scale
      return {
        scale,
        offset: {
          x: anchor.x - (anchor.x - current.offset.x) * ratio,
          y: anchor.y - (anchor.y - current.offset.y) * ratio,
        },
      }
    })
  }, [])

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const bounds = element.getBoundingClientRect()
      const anchor = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
      zoomAround(anchor, Math.exp(-event.deltaY * 0.0015))
    }
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [zoomAround])

  const zoomBy = (factor: number) => {
    const area = measureCanvas()
    if (area) zoomAround(centerOf(area), factor)
  }

  const pan = (movement: Point) =>
    setView((current) => ({
      ...current,
      offset: { x: current.offset.x + movement.x, y: current.offset.y + movement.y },
    }))

  const toDiagramPoint = (client: { clientX: number; clientY: number }): Point => {
    const bounds = canvas.current?.getBoundingClientRect()
    return {
      x: (client.clientX - (bounds?.left ?? 0) - view.offset.x) / view.scale,
      y: (client.clientY - (bounds?.top ?? 0) - view.offset.y) / view.scale,
    }
  }

  const toCanvasPoint = (point: Point): Point => ({
    x: point.x * view.scale + view.offset.x,
    y: point.y * view.scale + view.offset.y,
  })

  return {
    canvas,
    view,
    fit,
    zoomBy,
    pan,
    keepViewForNextState,
    toDiagramPoint,
    toCanvasPoint,
  }
}

export type DiagramView = ReturnType<typeof useDiagramView>
