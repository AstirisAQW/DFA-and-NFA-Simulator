import type { Workspace, WorkspaceStore } from '../application/workspaceStore'
import { deserializeMachine, serializeMachine } from './machineFormat'

const MACHINE_KEY = 'automaton-simulator.machine'
const INPUT_KEY = 'automaton-simulator.input'
const UNREADABLE_MACHINE_KEY = 'automaton-simulator.unreadable-machine'

const keepUnreadableMachineForRepair = (savedMachine: string) =>
  localStorage.setItem(UNREADABLE_MACHINE_KEY, savedMachine)

function read(storage: Storage): Workspace | null {
  const savedMachine = storage.getItem(MACHINE_KEY)
  if (savedMachine === null) return null
  const machine = deserializeMachine(savedMachine)
  if (!machine.ok) {
    keepUnreadableMachineForRepair(savedMachine)
    return null
  }
  return { machine: machine.value, input: storage.getItem(INPUT_KEY) ?? '' }
}

function ignoreBlockedOrFullStorage<Value>(access: () => Value): Value | null {
  try {
    return access()
  } catch {
    return null
  }
}

export const browserWorkspaceStore: WorkspaceStore = {
  load() {
    return ignoreBlockedOrFullStorage(() => {
      const [ownTab, sharedByTabs] = [sessionStorage, localStorage]
      return read(ownTab) ?? read(sharedByTabs)
    })
  },
  save({ machine, input }) {
    ignoreBlockedOrFullStorage(() => {
      for (const storage of [sessionStorage, localStorage]) {
        storage.setItem(MACHINE_KEY, serializeMachine(machine))
        storage.setItem(INPUT_KEY, input)
      }
    })
  },
}
