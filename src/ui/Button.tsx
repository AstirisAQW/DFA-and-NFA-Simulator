import type { ComponentProps } from 'react'

const LOOKS = {
  outlined:
    'border-control-line bg-surface text-ink hover:bg-hover active:bg-line disabled:border-line disabled:bg-transparent disabled:text-ink-disabled',
  quiet:
    'border-transparent bg-transparent text-ink enabled:hover:bg-hover disabled:text-ink-disabled aria-pressed:bg-accent-soft aria-pressed:text-accent-strong aria-pressed:enabled:hover:bg-hover',
  primary:
    'border-accent bg-accent text-white hover:bg-accent-strong disabled:border-line disabled:bg-hover disabled:text-ink-muted',
  danger: 'border-control-line bg-surface text-rejected hover:bg-rejected-soft',
  quietDanger: 'border-transparent bg-transparent text-rejected hover:bg-hover',
}

const SHAPES = {
  text: 'h-control px-3',
  tightText: 'h-control px-2',
  icon: 'h-control w-control',
  tile: 'w-full flex-col px-1 py-1.5 text-small phone:h-control phone:py-0 phone:text-body',
}

export interface ButtonProps extends ComponentProps<'button'> {
  look?: keyof typeof LOOKS
  shape?: keyof typeof SHAPES
}

export function Button({
  look = 'outlined',
  shape = 'text',
  className = '',
  ...attributes
}: ButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-[0.4rem] rounded-control border font-action whitespace-nowrap transition-[background-color] duration-150 ease-out disabled:cursor-not-allowed [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75] ${LOOKS[look]} ${SHAPES[shape]} ${className}`}
      {...attributes}
    />
  )
}
