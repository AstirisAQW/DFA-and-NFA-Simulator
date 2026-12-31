import {
  addTransition,
  createAutomaton,
  setAccepting,
  setStartState,
  type Transition,
} from '../domain/automaton'
import { failure, success, type Result } from '../domain/result'
import {
  findFreePosition,
  placeState,
  type MachineDocument,
  type Point,
} from '../application/machineDocument'

const FILE_FORMAT = 'dfa-nfa-simulator'
const NOT_A_MACHINE_FILE = 'This file is not a machine exported from the simulator.'

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isString = (value: unknown): value is string => typeof value === 'string'

const isPoint = (value: unknown): value is JsonObject & Point =>
  isObject(value) && Number.isFinite(value.x) && Number.isFinite(value.y)

const isTransition = (value: unknown): value is JsonObject & Transition =>
  isObject(value) && isString(value.from) && isString(value.symbol) && isString(value.to)

export const serializeMachine = ({ automaton, positions }: MachineDocument): string =>
  JSON.stringify({ format: FILE_FORMAT, version: 1, ...automaton, positions }, null, 2)

export function deserializeMachine(text: string): Result<MachineDocument> {
  let content: unknown
  try {
    content = JSON.parse(text)
  } catch {
    return failure(NOT_A_MACHINE_FILE)
  }
  if (!isObject(content) || content.format !== FILE_FORMAT) return failure(NOT_A_MACHINE_FILE)

  const { kind, states, startState, acceptStates, transitions, positions } = content
  const hasValidShape =
    (kind === 'DFA' || kind === 'NFA') &&
    Array.isArray(states) &&
    states.every(isString) &&
    Array.isArray(acceptStates) &&
    Array.isArray(transitions) &&
    transitions.every(isTransition)
  if (!hasValidShape) return failure('This machine file is incomplete or damaged.')

  let machine: MachineDocument = { automaton: createAutomaton(kind), positions: {} }
  for (const state of states) {
    const savedPosition = isObject(positions) ? positions[state] : undefined
    const placed = placeState(
      machine,
      state,
      isPoint(savedPosition)
        ? { x: savedPosition.x, y: savedPosition.y }
        : findFreePosition(machine),
    )
    if (!placed.ok) return failure(`This file has a problem: ${placed.reason}`)
    machine = placed.value
  }

  let { automaton } = machine
  for (const { from, symbol, to } of transitions) {
    const added = addTransition(automaton, { from, symbol, to })
    if (!added.ok) return failure(`This file has a problem: ${added.reason}`)
    automaton = added.value
  }
  for (const state of automaton.states) {
    if (acceptStates.includes(state)) automaton = setAccepting(automaton, state, true)
    if (startState === state) automaton = setStartState(automaton, state)
  }
  return success({ ...machine, automaton })
}
