import { useCallback, useMemo, useState } from 'react'
import type { MachineDocument } from '../application/machineDocument'
import {
  amendMachine,
  createEditorCommands,
  redo,
  replaceMachine,
  replaceMachineAndInput,
  startEditor,
  undo,
} from '../application/machineEditor'
import type { Workspace } from '../application/workspaceStore'

export function useMachineEditor(initialWorkspace: Workspace) {
  const [state, setState] = useState(() => startEditor(initialWorkspace))
  const { history, input } = state
  const { machine } = history.present

  const openMachine = useCallback(
    (opened: MachineDocument) => setState((current) => replaceMachine(current, opened)),
    [],
  )

  const commands = useMemo(
    () =>
      createEditorCommands(machine, {
        replace: openMachine,
        amend: (amended) => setState((current) => amendMachine(current, amended)),
      }),
    [machine, openMachine],
  )

  return {
    machine,
    input,
    changeInput: (next: string) => setState((current) => ({ ...current, input: next })),
    commands,
    openMachine,
    openExample: (example: Workspace) =>
      setState((current) => replaceMachineAndInput(current, example)),
    undo: useCallback(() => setState(undo), []),
    redo: useCallback(() => setState(redo), []),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  }
}
