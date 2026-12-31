import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { positionOf, type MachineDocument, type Point } from '../../application/machineDocument'
import type { EditorCommands } from '../../application/machineEditor'
import { nextFreeStateName, type StateName } from '../../domain/automaton'
import type { Selection } from '../selection'
import { STATE_RADIUS } from '../../application/diagramLayout'
import type { DiagramTool } from './DiagramToolbar'
import type { DiagramView } from './useDiagramView'

export interface Connection {
  from: StateName
  to: StateName
}

export interface EditedConnection extends Connection {
  newStatePosition?: Point
}

const SMALLEST_DELIBERATE_DRAG_IN_PIXELS = 4

type Gesture =
  | { type: 'pan'; hasMoved: boolean }
  | { type: 'move-state'; state: StateName; grabOffset: Point; hasMoved: boolean }
  | { type: 'draw-connection'; from: StateName; hasMoved: boolean }

const isPrimaryButtonOfFirstPointer = (event: PointerEvent) => event.button === 0 && event.isPrimary

interface DiagramGestureOptions {
  diagramView: DiagramView
  machine: MachineDocument
  commands: EditorCommands
  tool: DiagramTool
  onSelect: (selection: Selection) => void
  onEditConnection: (connection: EditedConnection) => void
  onEditName: () => void
}

export function useDiagramGestures(options: DiagramGestureOptions) {
  const { diagramView, machine, commands, tool, onSelect, onEditConnection } = options
  const { canvas, pan, toDiagramPoint } = diagramView
  const { automaton } = machine

  const gesture = useRef<Gesture | null>(null)
  const lastPointer = useRef<Point>({ x: 0, y: 0 })
  const [movedState, setMovedState] = useState<{ state: StateName; position: Point } | null>(null)
  const [drawnConnection, setDrawnConnection] = useState<{ from: StateName; end: Point } | null>(
    null,
  )
  const [connectionSource, setConnectionSource] = useState<StateName | null>(null)

  const begin = (event: PointerEvent, started: Gesture) => {
    gesture.current = started
    lastPointer.current = { x: event.clientX, y: event.clientY }
    canvas.current?.setPointerCapture(event.pointerId)
  }

  const end = () => {
    const finished = gesture.current
    gesture.current = null
    setMovedState(null)
    setDrawnConnection(null)
    return finished
  }

  const toWholePixels = ({ x, y }: Point): Point => ({ x: Math.round(x), y: Math.round(y) })

  const stateAt = (point: Point) =>
    automaton.states.findLast((state) => {
      const center = positionOf(machine, state)
      return Math.hypot(center.x - point.x, center.y - point.y) <= STATE_RADIUS
    })

  const addStateAt = (position: Point) => {
    const name = nextFreeStateName(automaton)
    const isFirstState = automaton.states.length === 0
    diagramView.keepViewForNextState()
    commands.addState(name, { isStart: isFirstState, isAccept: false }, toWholePixels(position))
    onSelect({ type: 'state', state: name })
  }

  const activateState = (state: StateName) => {
    if (tool !== 'connect') {
      onSelect({ type: 'state', state })
    } else if (connectionSource === null) {
      setConnectionSource(state)
    } else {
      onEditConnection({ from: connectionSource, to: state })
      setConnectionSource(null)
    }
  }

  const draggedPosition = (event: PointerEvent, grabOffset: Point): Point => {
    const pointer = toDiagramPoint(event)
    return toWholePixels({ x: pointer.x + grabOffset.x, y: pointer.y + grabOffset.y })
  }

  const pressState = (event: PointerEvent, state: StateName) => {
    if (!isPrimaryButtonOfFirstPointer(event)) return
    event.stopPropagation()
    activateState(state)
    if (tool === 'connect') return
    const pointer = toDiagramPoint(event)
    const center = positionOf(machine, state)
    const grabOffset = { x: center.x - pointer.x, y: center.y - pointer.y }
    begin(event, { type: 'move-state', state, grabOffset, hasMoved: false })
  }

  const pressConnectionHandle = (event: PointerEvent, from: StateName) => {
    if (!isPrimaryButtonOfFirstPointer(event)) return
    event.stopPropagation()
    onSelect({ type: 'state', state: from })
    begin(event, { type: 'draw-connection', from, hasMoved: false })
  }

  const pressCanvas = (event: PointerEvent) => {
    if (isPrimaryButtonOfFirstPointer(event)) begin(event, { type: 'pan', hasMoved: false })
  }

  const movePointer = (event: PointerEvent) => {
    const current = gesture.current
    if (!current || !event.isPrimary) return
    const movement = {
      x: event.clientX - lastPointer.current.x,
      y: event.clientY - lastPointer.current.y,
    }
    if (
      !current.hasMoved &&
      Math.hypot(movement.x, movement.y) < SMALLEST_DELIBERATE_DRAG_IN_PIXELS
    )
      return
    lastPointer.current = { x: event.clientX, y: event.clientY }
    current.hasMoved = true
    if (current.type === 'pan') pan(movement)
    if (current.type === 'draw-connection') {
      setDrawnConnection({ from: current.from, end: toDiagramPoint(event) })
    }
    if (current.type === 'move-state') {
      setMovedState({ state: current.state, position: draggedPosition(event, current.grabOffset) })
    }
  }

  const clickCanvas = (point: Point) => {
    if (tool === 'add-state') {
      addStateAt(point)
      return
    }
    onSelect(null)
    setConnectionSource(null)
  }

  const releasePointer = (event: PointerEvent) => {
    if (!event.isPrimary) return
    const finished = end()
    if (!finished) return
    const point = toDiagramPoint(event)
    if (finished.type === 'pan') {
      if (!finished.hasMoved) clickCanvas(point)
      return
    }
    if (!finished.hasMoved) return
    if (finished.type === 'draw-connection') {
      const target = stateAt(point)
      onEditConnection(
        target === undefined
          ? {
              from: finished.from,
              to: nextFreeStateName(automaton),
              newStatePosition: toWholePixels(point),
            }
          : { from: finished.from, to: target },
      )
    } else if (automaton.states.includes(finished.state)) {
      commands.moveState(finished.state, draggedPosition(event, finished.grabOffset))
    }
  }

  const doubleClickCanvas = (event: MouseEvent) => {
    if (tool !== 'select' || event.target !== canvas.current) return
    const point = toDiagramPoint(event)
    if (stateAt(point) === undefined) addStateAt(point)
    else options.onEditName()
  }

  const keepFocusInSymbolEditor = (event: MouseEvent) => {
    if (tool === 'connect') event.preventDefault()
  }

  return {
    movedState,
    drawnConnection,
    connectionSource,
    connectionTarget: drawnConnection ? stateAt(drawnConnection.end) : undefined,
    activateState,
    pressState,
    pressConnectionHandle,
    cancelConnection: () => setConnectionSource(null),
    canvasHandlers: {
      onPointerDown: pressCanvas,
      onPointerMove: movePointer,
      onPointerUp: releasePointer,
      onPointerCancel: (event: PointerEvent) => void (event.isPrimary && end()),
      onDoubleClick: doubleClickCanvas,
      onMouseDown: keepFocusInSymbolEditor,
    },
  }
}
