import type { MachineDocument } from '../application/machineDocument'
import type { ExportFormat, MachineFiles } from '../application/machineFiles'
import { failure, success } from '../domain/result'
import { drawWholeDiagram, loadFontsUsedInImage, type ImageTheme } from './imageDiagram'
import { toLatexDocument } from './latexDiagram'
import { deserializeMachine, serializeMachine } from './machineFormat'

const FILE_NAME_ENDINGS: Record<ExportFormat, string> = {
  png: 'diagram.png',
  latex: 'diagram.tex',
  json: 'machine.json',
}

function readTheme(): ImageTheme {
  const styles = getComputedStyle(document.documentElement)
  const token = (name: string) => styles.getPropertyValue(name).trim()
  return {
    ink: token('--color-ink'),
    edge: token('--color-edge'),
    labelBorder: token('--color-control-line'),
    background: token('--color-surface'),
    interfaceFont: token('--font-interface'),
    notationFont: token('--font-notation'),
  }
}

async function createImage(machine: MachineDocument): Promise<Blob | null> {
  const theme = readTheme()
  await loadFontsUsedInImage(machine, theme)
  const canvas = drawWholeDiagram(machine, theme)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

async function createFile(machine: MachineDocument, format: ExportFormat): Promise<Blob | null> {
  if (format === 'png') return createImage(machine)
  if (format === 'latex') return new Blob([toLatexDocument(machine)], { type: 'text/x-tex' })
  return new Blob([serializeMachine(machine)], { type: 'application/json' })
}

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const browserMachineFiles: MachineFiles = {
  async open(file) {
    const text = await file.text().catch(() => null)
    if (text === null)
      return failure('This file could not be read. Check that it still exists, then open it again.')
    return deserializeMachine(text)
  },
  async export(machine, format) {
    const file = await createFile(machine, format).catch(() => null)
    if (!file) return failure('The file could not be created. Try again, or export another format.')
    download(file, `${machine.automaton.kind.toLowerCase()}-${FILE_NAME_ENDINGS[format]}`)
    return success(undefined)
  },
}
