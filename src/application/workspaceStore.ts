import type { MachineDocument } from './machineDocument'

export interface Workspace {
  machine: MachineDocument
  input: string
}

export interface WorkspaceStore {
  load(): Workspace | null
  save(workspace: Workspace): void
}
