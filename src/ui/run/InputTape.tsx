import { useEffect, useRef } from 'react'
import type { RunStep } from '../../domain/run'

const CELL =
  'grid size-9 flex-none place-items-center rounded-control border-[1.5px] font-notation text-reading leading-none font-semibold transition-[background-color] duration-180 ease-out'

const CELL_BY_PROGRESS = {
  unread: 'border-control-line bg-surface',
  current: 'border-accent bg-accent text-white',
  read: 'border-transparent bg-read text-ink-muted',
}

interface InputTapeProps {
  symbols: readonly string[]
  step: RunStep | null
}

function centerInRowWithoutScrollingPage(row: HTMLElement, cell: HTMLElement) {
  const cellStart = cell.offsetLeft - row.offsetLeft
  row.scrollLeft = cellStart - (row.clientWidth - cell.offsetWidth) / 2
}

export function InputTape({ symbols, step }: InputTapeProps) {
  const tape = useRef<HTMLOListElement>(null)
  const currentCell = useRef<HTMLLIElement>(null)
  const symbolsRead = step?.symbolsRead ?? 0
  const currentIndex = symbolsRead - 1

  useEffect(() => {
    if (tape.current && currentCell.current)
      centerInRowWithoutScrollingPage(tape.current, currentCell.current)
  }, [currentIndex])

  const progressOf = (index: number): keyof typeof CELL_BY_PROGRESS => {
    if (index === currentIndex) return 'current'
    return index < currentIndex ? 'read' : 'unread'
  }

  return (
    <ol
      ref={tape}
      className="flex max-w-full gap-1.25 overflow-x-auto"
      aria-label={`Input, ${symbolsRead} of ${symbols.length} symbols read`}
    >
      {symbols.length === 0 && <li className={`${CELL} ${CELL_BY_PROGRESS.unread}`}>ε</li>}
      {symbols.map((symbol, index) => (
        <li
          key={index}
          ref={index === currentIndex ? currentCell : undefined}
          className={`${CELL} ${CELL_BY_PROGRESS[progressOf(index)]}`}
          data-progress={progressOf(index)}
        >
          {symbol}
        </li>
      ))}
    </ol>
  )
}
