import { Download } from 'lucide-react'
import type { ExportFormat } from '../../application/machineFiles'
import { HeaderMenu, HeaderMenuItem } from './HeaderMenu'

interface ExportMenuProps {
  hasDiagram: boolean
  onExport: (format: ExportFormat) => void
}

const EXPORT_CHOICES = [
  { format: 'png', title: 'Image (PNG)', description: 'For documents and slides' },
  { format: 'latex', title: 'LaTeX (TikZ)', description: 'For homework written in LaTeX' },
  {
    format: 'json',
    title: 'Machine file (JSON)',
    description: 'Open it here later to keep editing',
  },
] as const

export function ExportMenu({ hasDiagram, onExport }: ExportMenuProps) {
  return (
    <HeaderMenu id="export-menu" label="Export" Icon={Download} hidesLabelWhenNarrow>
      <ul>
        {EXPORT_CHOICES.map(({ format, title, description }) => (
          <HeaderMenuItem
            key={format}
            title={title}
            description={hasDiagram ? description : 'Add a state first'}
            isDisabled={!hasDiagram}
            onChoose={() => onExport(format)}
          />
        ))}
      </ul>
    </HeaderMenu>
  )
}
