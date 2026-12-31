import type { Result } from '../domain/result'
import type { MachineDocument } from './machineDocument'

export type ExportFormat = 'png' | 'latex' | 'json'

export interface MachineFiles {
  open(file: File): Promise<Result<MachineDocument>>
  export(machine: MachineDocument, format: ExportFormat): Promise<Result<void>>
}
