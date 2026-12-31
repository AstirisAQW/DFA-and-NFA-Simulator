import { useEffect } from 'react'

export type Shortcuts = Record<string, () => void>

const isWithin = (target: EventTarget | null, selector: string) =>
  target instanceof Element && target.closest(selector) !== null

const TEXT_FIELDS = 'input:not([type=checkbox], [type=radio]), select, textarea'

const isHandledByFocusedControl = (key: string, target: EventTarget | null) =>
  (key === 'space' && isWithin(target, 'button, input')) ||
  (key.startsWith('arrow') && isWithin(target, 'input'))

const describeKey = (event: KeyboardEvent) => {
  const hasModifier = event.ctrlKey || event.metaKey
  return [
    hasModifier && 'mod',
    hasModifier && event.shiftKey && 'shift',
    event.altKey && 'alt',
    event.key === ' ' ? 'space' : event.key.toLowerCase(),
  ]
    .filter(Boolean)
    .join('+')
}

export function useShortcuts(shortcuts: Shortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isWithin(event.target, TEXT_FIELDS)) return
      if (document.querySelector(':popover-open')) return
      const key = describeKey(event)
      const action = shortcuts[key]
      if (!action || isHandledByFocusedControl(key, event.target)) return
      event.preventDefault()
      const wouldFlicker = event.repeat && key === 'space'
      if (!wouldFlicker) action()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })
}
