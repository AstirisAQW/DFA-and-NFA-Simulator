import { useRef, useState } from 'react'
import {
  ARROWHEAD,
  layOutEdges,
  STATE_RADIUS,
  widthOfEdgeLabel,
} from '../../application/diagramLayout'
import type { ExampleMachine } from '../../application/exampleMachines'
import { positionOf, type MachineDocument, type Point } from '../../application/machineDocument'
import type { EditorCommands } from '../../application/machineEditor'
import { isAcceptState, isSameTransition, type StateName } from '../../domain/automaton'
import type { Selection } from '../selection'
import { FLOATING } from '../surfaces'
import { useShortcuts } from '../useShortcuts'
import { DiagramToolbar, type DiagramTool } from './DiagramToolbar'
import { EdgeToolbar } from './EdgeToolbar'
import { EmptyDiagram } from './EmptyDiagram'
import type { Highlight } from './highlight'
import { StateNode } from './StateNode'
import { StateToolbar } from './StateToolbar'
import { SymbolEditor } from './SymbolEditor'
import { TransitionEdge } from './TransitionEdge'
import { useDiagramGestures, type Connection, type EditedConnection } from './useDiagramGestures'
import { gridStyle } from './gridStyle'
import { useDiagramView } from './useDiagramView'

interface DiagramProps {
  machine: MachineDocument
  commands: EditorCommands
  selection: Selection
  onSelect: (selection: Selection) => void
  onRemoveSelection: () => void
  onProblem: (problem: string) => void
  onOpenExample: (example: ExampleMachine) => void
  highlight: Highlight
  openedCount: number
}

const HINT = `absolute bottom-3 left-1/2 w-max max-w-[calc(100%_-_1.5rem)] -translate-x-1/2 px-3 py-2 ${FLOATING}`

const ZOOM_STEP = 1.25
const ARROWHEADS = [
  { id: 'arrowhead', fill: 'fill-edge' },
  { id: 'arrowhead-active', fill: 'fill-accent' },
]

export function Diagram(props: DiagramProps) {
  const { machine, commands, selection, onSelect, highlight } = props
  const { automaton } = machine

  const [tool, setTool] = useState<DiagramTool>('select')
  const [editedConnection, setEditedConnection] = useState<EditedConnection | null>(null)
  const nameField = useRef<HTMLInputElement>(null)

  const diagramView = useDiagramView(
    automaton.states.map((state) => positionOf(machine, state)),
    () =>
      layOutEdges(automaton, (state) => positionOf(machine, state)).map(({ shape, label }) => ({
        ...shape.labelPosition,
        width: widthOfEdgeLabel(label),
      })),
    props.openedCount,
  )
  const { canvas, view, fit, zoomBy, toCanvasPoint } = diagramView

  const gestures = useDiagramGestures({
    diagramView,
    machine,
    commands,
    tool,
    onSelect,
    onEditConnection: setEditedConnection,
    onEditName: () => nameField.current?.select(),
  })
  const { movedState, drawnConnection, connectionSource } = gestures

  const [openedCount, setOpenedCount] = useState(props.openedCount)
  const hasOpenedAnotherMachine = openedCount !== props.openedCount
  const isGone = (state: StateName) => hasOpenedAnotherMachine || !automaton.states.includes(state)
  const isTargetGone = ({ to, newStatePosition }: EditedConnection) =>
    newStatePosition ? automaton.states.includes(to) : isGone(to)
  if (editedConnection && (isGone(editedConnection.from) || isTargetGone(editedConnection))) {
    setEditedConnection(null)
  }
  if (connectionSource !== null && isGone(connectionSource)) gestures.cancelConnection()
  if (hasOpenedAnotherMachine) setOpenedCount(props.openedCount)

  const changeTool = (nextTool: DiagramTool) => {
    setTool(nextTool)
    setEditedConnection(null)
    gestures.cancelConnection()
  }

  useShortcuts({
    v: () => changeTool('select'),
    a: () => changeTool('add-state'),
    c: () => changeTool('connect'),
    escape: () => {
      changeTool('select')
      onSelect(null)
    },
  })

  const currentPositionOf = (state: StateName) =>
    movedState?.state === state ? movedState.position : positionOf(machine, state)

  const edges = layOutEdges(automaton, currentPositionOf)

  const edgeBetween = ({ from, to }: Connection) =>
    edges.find((edge) => edge.from === from && edge.to === to)

  const anchorBelow = ({ x, y }: Point) => toCanvasPoint({ x, y: y + STATE_RADIUS })

  const anchorOfConnection = ({ from, to, newStatePosition }: EditedConnection) => {
    const start = currentPositionOf(from)
    const end = newStatePosition ?? currentPositionOf(to)
    return anchorBelow({ x: (start.x + end.x) / 2, y: Math.max(start.y, end.y) })
  }

  const saveSymbols = ({ from, to, newStatePosition }: EditedConnection, symbols: string) => {
    if (!newStatePosition) return commands.replaceSymbols(from, symbols, to)
    const refusal = commands.connectToNewState(from, symbols, to, newStatePosition)
    if (refusal === null) {
      diagramView.keepViewForNextState()
      onSelect({ type: 'state', state: to })
    }
    return refusal
  }

  const saveTypedNameBeforeFocusMoves = (target: EventTarget) => {
    const field = document.activeElement
    if (field instanceof HTMLInputElement && target !== field) field.blur()
  }

  const unfinishedLine =
    drawnConnection ??
    (editedConnection?.newStatePosition && {
      from: editedConnection.from,
      end: editedConnection.newStatePosition,
    })

  const selectedEdge = selection?.type === 'edge' ? edgeBetween(selection) : undefined

  const isDragging = movedState !== null || drawnConnection !== null
  const showsSelectionToolbar = tool !== 'connect' && !isDragging && editedConnection === null

  return (
    <section
      className="group/diagram col-start-1 row-start-1 flex min-h-0 phone:flex-col"
      aria-label="State diagram"
      data-tool={tool}
      onPointerDownCapture={(event) => saveTypedNameBeforeFocusMoves(event.target)}
    >
      <DiagramToolbar
        tool={tool}
        zoom={view.scale}
        onChangeTool={changeTool}
        onZoomIn={() => zoomBy(ZOOM_STEP)}
        onZoomOut={() => zoomBy(1 / ZOOM_STEP)}
        onFit={fit}
      />
      <div className="relative min-w-0 flex-1 overflow-hidden phone:h-96 phone:flex-none">
        <svg
          ref={canvas}
          className={`block size-full touch-none select-none diagram-grid ${tool === 'add-state' ? 'cursor-copy' : 'cursor-grab active:cursor-grabbing'}`}
          style={gridStyle(view)}
          {...gestures.canvasHandlers}
        >
          <defs>
            {ARROWHEADS.map(({ id, fill }) => (
              <marker
                key={id}
                id={id}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth={ARROWHEAD.length}
                markerHeight={ARROWHEAD.length}
                markerUnits="userSpaceOnUse"
                orient="auto-start-reverse"
              >
                <path className={fill} d="M 0 0.5 L 10 5 L 0 9.5 z" />
              </marker>
            ))}
          </defs>
          <g transform={`translate(${view.offset.x} ${view.offset.y}) scale(${view.scale})`}>
            {edges.map((edge, renameProofKey) => {
              const connection = { from: edge.from, to: edge.to }
              return (
                <TransitionEdge
                  key={renameProofKey}
                  shape={edge.shape}
                  label={edge.label}
                  description={`Transition from ${edge.from} to ${edge.to} on ${edge.label}`}
                  isSelected={
                    selection?.type === 'edge' &&
                    selection.from === edge.from &&
                    selection.to === edge.to
                  }
                  isTaken={edge.transitions.some((transition) =>
                    highlight.transitionsTaken.some((taken) => isSameTransition(taken, transition)),
                  )}
                  onSelect={() => onSelect({ type: 'edge', ...connection })}
                  onEdit={() => setEditedConnection(connection)}
                />
              )
            })}
            {unfinishedLine && (
              <line
                className="pointer-events-none stroke-accent stroke-3"
                strokeDasharray="7 5"
                x1={currentPositionOf(unfinishedLine.from).x}
                y1={currentPositionOf(unfinishedLine.from).y}
                x2={unfinishedLine.end.x}
                y2={unfinishedLine.end.y}
                markerEnd="url(#arrowhead-active)"
              />
            )}
            {automaton.states.map((state, renameProofKey) => (
              <StateNode
                key={renameProofKey}
                name={state}
                position={currentPositionOf(state)}
                isStart={automaton.startState === state}
                isAccept={isAcceptState(automaton, state)}
                isSelected={selection?.type === 'state' && selection.state === state}
                isCurrent={highlight.currentStates.includes(state)}
                isConnecting={connectionSource === state || gestures.connectionTarget === state}
                verdict={highlight.verdict}
                onPointerDown={(event) => gestures.pressState(event, state)}
                onHandlePointerDown={(event) => gestures.pressConnectionHandle(event, state)}
                onSelect={() => gestures.activateState(state)}
                onNudge={(movement, isKeyHeld) => {
                  const { x, y } = positionOf(machine, state)
                  commands.moveState(state, { x: x + movement.x, y: y + movement.y }, isKeyHeld)
                }}
              />
            ))}
          </g>
        </svg>
        {tool === 'connect' && !editedConnection && automaton.states.length > 0 && (
          <p className={HINT} role="status">
            {connectionSource === null
              ? 'Choose the state the transition leaves.'
              : `Choose where ${connectionSource} goes. Choose ${connectionSource} again for a loop.`}
          </p>
        )}
        {tool === 'add-state' && selection === null && (
          <p className={HINT}>Click the canvas to place a state.</p>
        )}

        {showsSelectionToolbar && selection?.type === 'state' && (
          <StateToolbar
            automaton={automaton}
            state={selection.state}
            commands={commands}
            anchor={anchorBelow(currentPositionOf(selection.state))}
            nameField={nameField}
            onRenamed={(state) => onSelect({ type: 'state', state })}
            onProblem={props.onProblem}
            onAddLoop={() => setEditedConnection({ from: selection.state, to: selection.state })}
            onRemove={props.onRemoveSelection}
          />
        )}
        {showsSelectionToolbar && selectedEdge && (
          <EdgeToolbar
            connection={selectedEdge}
            anchor={toCanvasPoint(selectedEdge.shape.labelPosition)}
            onEdit={() => setEditedConnection({ from: selectedEdge.from, to: selectedEdge.to })}
            onRemove={props.onRemoveSelection}
          />
        )}
        {editedConnection && (
          <SymbolEditor
            key={JSON.stringify(editedConnection)}
            connection={editedConnection}
            currentSymbols={edgeBetween(editedConnection)?.label ?? ''}
            kind={automaton.kind}
            anchor={anchorOfConnection(editedConnection)}
            onSave={(symbols) => saveSymbols(editedConnection, symbols)}
            onClose={() => setEditedConnection(null)}
            findSelectedItem={() =>
              canvas.current?.querySelector<SVGElement>('[aria-pressed="true"]')
            }
          />
        )}

        {automaton.states.length === 0 && tool !== 'add-state' && (
          <EmptyDiagram onOpenExample={props.onOpenExample} />
        )}
      </div>
    </section>
  )
}
