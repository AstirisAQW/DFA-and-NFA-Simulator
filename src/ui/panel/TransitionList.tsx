import { X } from 'lucide-react'
import type { Transition } from '../../domain/automaton'
import { IconButton } from '../IconButton'

interface TransitionListProps {
  transitions: readonly Transition[]
  onRemove: (transition: Transition) => void
}

export function TransitionList({ transitions, onRemove }: TransitionListProps) {
  return (
    <ul className="mb-3">
      {transitions.map((transition, renameProofKey) => {
        const { from, symbol, to } = transition
        return (
          <li
            key={renameProofKey}
            className="flex items-center justify-between border-b border-line"
          >
            <span>
              <span className="font-notation font-strong">{symbol}</span> goes to {to}
            </span>
            <IconButton
              label={`Delete transition from ${from} to ${to} on ${symbol}`}
              Icon={X}
              look="quiet"
              onClick={() => onRemove(transition)}
            />
          </li>
        )
      })}
    </ul>
  )
}
