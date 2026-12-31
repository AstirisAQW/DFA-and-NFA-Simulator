import {
  changeKind,
  connectStates,
  disconnectStates,
  removeTransition,
  replaceSymbols,
  setAccepting,
  setStartState,
  type Automaton,
  type AutomatonKind,
  type StateName,
  type Transition,
} from '../domain/automaton'
import { success, type Result } from '../domain/result'
import {
  amendLatestEdit,
  recordEdit,
  redoEdit,
  startHistory,
  undoEdit,
  type EditHistory,
} from './editHistory'
import {
  createMachineDocument,
  moveState,
  placeState,
  removePlacedState,
  renamePlacedState,
  type MachineDocument,
  type Point,
} from './machineDocument'
import type { Workspace } from './workspaceStore'

export type EditProblem = string | null

interface MachineVersion {
  machine: MachineDocument
  replacedInput?: { before: string; after: string }
}

export interface EditorState {
  history: EditHistory<MachineVersion>
  input: string
}

export const startEditor = ({ machine, input }: Workspace): EditorState => ({
  history: startHistory<MachineVersion>({ machine }),
  input,
})

export const replaceMachine = (state: EditorState, machine: MachineDocument): EditorState =>
  machine === state.history.present.machine
    ? state
    : { ...state, history: recordEdit(state.history, { machine }) }

export const amendMachine = (state: EditorState, machine: MachineDocument): EditorState => ({
  ...state,
  history: amendLatestEdit(state.history, { ...state.history.present, machine }),
})

export const replaceMachineAndInput = (
  { history, input }: EditorState,
  opened: Workspace,
): EditorState => ({
  history: recordEdit(history, {
    machine: opened.machine,
    replacedInput: { before: input, after: opened.input },
  }),
  input: opened.input,
})

export function undo({ history, input }: EditorState): EditorState {
  const undone = undoEdit(history)
  const replacedInput = undone === history ? undefined : history.present.replacedInput
  return { history: undone, input: replacedInput?.before ?? input }
}

export function redo({ history, input }: EditorState): EditorState {
  const redone = redoEdit(history)
  const replacedInput = redone === history ? undefined : redone.present.replacedInput
  return { history: redone, input: replacedInput?.after ?? input }
}

interface MachineUpdates {
  replace: (machine: MachineDocument) => void
  amend: (machine: MachineDocument) => void
}

export function createEditorCommands(machine: MachineDocument, { replace, amend }: MachineUpdates) {
  const attempt = (result: Result<MachineDocument>): EditProblem => {
    if (!result.ok) return result.reason
    replace(result.value)
    return null
  }
  const withAutomaton = (automaton: Automaton): MachineDocument =>
    automaton === machine.automaton ? machine : { ...machine, automaton }
  const attemptAutomaton = (result: Result<Automaton>) =>
    attempt(result.ok ? success(withAutomaton(result.value)) : result)

  return {
    addState: (
      name: StateName,
      roles: { isStart: boolean; isAccept: boolean },
      position?: Point,
    ) => {
      const placed = placeState(machine, name, position)
      if (!placed.ok) return placed.reason
      let { automaton } = placed.value
      if (roles.isStart) automaton = setStartState(automaton, name)
      if (roles.isAccept) automaton = setAccepting(automaton, name, true)
      return attempt(success({ ...placed.value, automaton }))
    },
    renameState: (state: StateName, newName: string) =>
      attempt(renamePlacedState(machine, state, newName)),
    moveState: (state: StateName, position: Point, continuesLastMove = false) => {
      const update = continuesLastMove ? amend : replace
      update(moveState(machine, state, position))
    },
    removeState: (state: StateName) => replace(removePlacedState(machine, state)),
    setStartState: (state: StateName | null) =>
      replace(withAutomaton(setStartState(machine.automaton, state))),
    setAccepting: (state: StateName, accepting: boolean) =>
      replace(withAutomaton(setAccepting(machine.automaton, state, accepting))),
    connectStates: (from: StateName, symbols: string, to: StateName) =>
      attemptAutomaton(connectStates(machine.automaton, from, symbols, to)),
    replaceSymbols: (from: StateName, symbols: string, to: StateName) =>
      attemptAutomaton(replaceSymbols(machine.automaton, from, symbols, to)),
    connectToNewState: (from: StateName, symbols: string, name: StateName, position: Point) => {
      const placed = placeState(machine, name, position)
      if (!placed.ok) return placed.reason
      const connected = connectStates(placed.value.automaton, from, symbols, name)
      return attempt(
        connected.ok ? success({ ...placed.value, automaton: connected.value }) : connected,
      )
    },
    disconnectStates: (from: StateName, to: StateName) =>
      replace(withAutomaton(disconnectStates(machine.automaton, from, to))),
    removeTransition: (transition: Transition) =>
      replace(withAutomaton(removeTransition(machine.automaton, transition))),
    changeKind: (kind: AutomatonKind) => attemptAutomaton(changeKind(machine.automaton, kind)),
    clear: () => replace(createMachineDocument(machine.automaton.kind)),
  }
}

export type EditorCommands = ReturnType<typeof createEditorCommands>
