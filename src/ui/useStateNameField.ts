import { useState, type ChangeEvent, type FocusEvent, type KeyboardEvent } from 'react'
import type { EditorCommands, EditProblem } from '../application/machineEditor'
import type { StateName } from '../domain/automaton'

interface StateNameFieldOptions {
  state: StateName
  commands: EditorCommands
  onRenamed: (newName: StateName) => void
  onProblem: (problem: string) => void
}

export function useStateNameField({
  state,
  commands,
  onRenamed,
  onProblem,
}: StateNameFieldOptions) {
  const [editedState, setEditedState] = useState(state)
  const [name, setName] = useState(state)
  const [problem, setProblem] = useState<EditProblem>(null)

  const reset = () => {
    setName(state)
    setProblem(null)
  }

  const isShowingAnotherState = editedState !== state
  if (isShowingAnotherState) {
    setEditedState(state)
    reset()
  }

  const attemptRename = (): EditProblem => {
    const newName = name.trim()
    if (newName === state) {
      reset()
      return null
    }
    const refusal = commands.renameState(state, newName)
    if (refusal === null) onRenamed(newName)
    return refusal
  }

  const rename = () => setProblem(attemptRename())

  const renameOnLeaving = (event: FocusEvent) => {
    const isOnlyLeavingWindow = document.activeElement === event.target
    if (isOnlyLeavingWindow) return
    const refusal = attemptRename()
    if (refusal === null) return
    reset()
    onProblem(`${state} was not renamed. ${refusal}`)
  }

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') reset()
    if (event.key !== 'Enter') return
    event.preventDefault()
    rename()
  }

  return {
    problem,
    isUnchanged: name.trim() === state,
    rename,
    renameOnLeaving,
    inputProps: {
      autoComplete: 'off',
      value: name,
      'aria-invalid': problem !== null,
      onChange: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value),
      onKeyDown: handleKey,
    },
  }
}
