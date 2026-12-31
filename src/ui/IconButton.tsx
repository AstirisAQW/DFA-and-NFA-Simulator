import type { LucideIcon } from 'lucide-react'
import { Button, type ButtonProps } from './Button'

interface IconButtonProps extends Omit<ButtonProps, 'shape'> {
  label: string
  Icon: LucideIcon
}

export function IconButton({ label, Icon, ...attributes }: IconButtonProps) {
  return (
    <Button shape="icon" aria-label={label} title={label} {...attributes}>
      <Icon aria-hidden />
    </Button>
  )
}
