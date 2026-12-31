import { X } from 'lucide-react'
import { IconButton } from '../IconButton'

interface InspectorHeaderProps {
  title: string
  onClose: () => void
}

export function InspectorHeader({ title, onClose }: InspectorHeaderProps) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="wrap-anywhere">{title}</h2>
      <IconButton label="Close details" Icon={X} look="quiet" onClick={onClose} />
    </div>
  )
}
