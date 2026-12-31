import {
  addState,
  createAutomaton,
  removeState,
  renameState,
  type Automaton,
  type AutomatonKind,
  type StateName,
} from '../domain/automaton'
import { success, type Result } from '../domain/result'

export interface Point {
  x: number
  y: number
}

export interface MachineDocument {
  automaton: Automaton
  positions: Readonly<Record<StateName, Point>>
}

const COLUMN_SPACING = 200
const ROW_SPACING = 170
const COLUMNS = 4
const MINIMUM_CLEARANCE = 110

export const createMachineDocument = (kind: AutomatonKind): MachineDocument => ({
  automaton: createAutomaton(kind),
  positions: {},
})

export const positionOf = (machine: MachineDocument, state: StateName): Point =>
  machine.positions[state] ?? { x: 0, y: 0 }

export function findFreePosition(machine: MachineDocument): Point {
  const occupied = machine.automaton.states.map((state) => positionOf(machine, state))
  for (let cell = 0; ; cell++) {
    const candidate = {
      x: (cell % COLUMNS) * COLUMN_SPACING,
      y: Math.floor(cell / COLUMNS) * ROW_SPACING,
    }
    const isClear = occupied.every(
      (point) => Math.hypot(point.x - candidate.x, point.y - candidate.y) >= MINIMUM_CLEARANCE,
    )
    if (isClear) return candidate
  }
}

export function placeState(
  machine: MachineDocument,
  name: StateName,
  position: Point = findFreePosition(machine),
): Result<MachineDocument> {
  const added = addState(machine.automaton, name)
  if (!added.ok) return added
  return success({
    automaton: added.value,
    positions: { ...machine.positions, [name]: position },
  })
}

export const moveState = (
  machine: MachineDocument,
  state: StateName,
  position: Point,
): MachineDocument => {
  const { x, y } = positionOf(machine, state)
  if (x === position.x && y === position.y) return machine
  return { ...machine, positions: { ...machine.positions, [state]: position } }
}

export function renamePlacedState(
  machine: MachineDocument,
  currentName: StateName,
  newName: StateName,
): Result<MachineDocument> {
  if (newName === currentName) return success(machine)
  const renamed = renameState(machine.automaton, currentName, newName)
  if (!renamed.ok) return renamed
  const { [currentName]: position = { x: 0, y: 0 }, ...otherPositions } = machine.positions
  return success({
    automaton: renamed.value,
    positions: { ...otherPositions, [newName]: position },
  })
}

export function removePlacedState(machine: MachineDocument, state: StateName): MachineDocument {
  const { [state]: _removed, ...positions } = machine.positions
  return { automaton: removeState(machine.automaton, state), positions }
}
