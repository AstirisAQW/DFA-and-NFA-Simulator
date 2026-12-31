import { useEffect } from 'react'

const PRESSES = ['pointerdown', 'keydown']
const BEFORE_OTHER_HANDLERS = { capture: true }

export function useBeforeEveryPress(action: () => void) {
  useEffect(() => {
    for (const press of PRESSES) window.addEventListener(press, action, BEFORE_OTHER_HANDLERS)
    return () => {
      for (const press of PRESSES) window.removeEventListener(press, action, BEFORE_OTHER_HANDLERS)
    }
  }, [action])
}
