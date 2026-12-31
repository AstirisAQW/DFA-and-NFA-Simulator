import { CircleAlert, X } from 'lucide-react'
import { IconButton } from '../IconButton'
import { FLOATING_PROBLEM } from '../surfaces'

interface NoticeProps {
  message: string
  onDismiss: () => void
}

export function Notice({ message, onDismiss }: NoticeProps) {
  return (
    <div
      className={`z-1 col-start-1 row-start-1 mx-3 mb-3 flex items-center gap-2.5 self-end justify-self-center py-1 pr-1.5 pl-3 phone:mt-3 phone:self-stretch ${FLOATING_PROBLEM}`}
      role="alert"
    >
      <CircleAlert className="w-4.5 shrink-0" aria-hidden />
      <p className="flex-1">{message}</p>
      <IconButton label="Dismiss message" Icon={X} look="quiet" onClick={onDismiss} />
    </div>
  )
}
