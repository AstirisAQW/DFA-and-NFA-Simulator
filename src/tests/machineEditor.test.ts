import { describe, expect, it } from 'vitest'
import { exampleMachines, secondToLastIsOne } from '../application/exampleMachines'
import type { MachineDocument } from '../application/machineDocument'
import {
  amendMachine,
  createEditorCommands,
  redo,
  replaceMachine,
  replaceMachineAndInput,
  startEditor,
  undo,
  type EditorState,
} from '../application/machineEditor'

const initial = startEditor({ machine: secondToLastIsOne.machine, input: '10' })
const machineOf = (state: EditorState) => state.history.present.machine

function editorStartingFrom(initialState: EditorState) {
  let state = initialState
  const commands = () =>
    createEditorCommands(machineOf(state), {
      replace: (machine: MachineDocument) => (state = replaceMachine(state, machine)),
      amend: (machine: MachineDocument) => (state = amendMachine(state, machine)),
    })
  return { commands, state: () => state }
}

describe('machine editor', () => {
  it('restores both the machine and the input when an opened example is undone', () => {
    const { machine, sampleInput } = exampleMachines[1]!
    const opened = replaceMachineAndInput(initial, { machine, input: sampleInput })
    expect(undo(opened)).toMatchObject({ input: '10' })
    expect(machineOf(undo(opened))).toBe(secondToLastIsOne.machine)
    expect(redo(undo(opened)).input).toBe(sampleInput)
  })

  it('undoes a continued move in one step', () => {
    const editor = editorStartingFrom(initial)
    editor.commands().moveState('q0', { x: 10, y: 0 })
    editor.commands().moveState('q0', { x: 20, y: 0 }, true)
    expect(machineOf(editor.state()).positions.q0).toEqual({ x: 20, y: 0 })
    expect(machineOf(undo(editor.state()))).toBe(secondToLastIsOne.machine)
  })

  it('explains a refused edit and keeps the machine', () => {
    const editor = editorStartingFrom(initial)
    expect(editor.commands().renameState('q0', 'q1')).toContain('already exists')
    expect(editor.state()).toBe(initial)
  })

  it('adds no state when its connection is refused', () => {
    const editor = editorStartingFrom(initial)
    expect(editor.commands().connectToNewState('q0', 'ab', 'q9', { x: 0, y: 0 })).not.toBeNull()
    expect(editor.state()).toBe(initial)
  })

  it('records no undo step for an edit that changes nothing', () => {
    const editor = editorStartingFrom(initial)
    editor.commands().moveState('q0', secondToLastIsOne.machine.positions.q0!)
    expect(editor.state()).toBe(initial)
  })
})
