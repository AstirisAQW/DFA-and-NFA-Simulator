import {
  endsInZeroOneDfa,
  endsInZeroOneNfa,
  type ExampleMachine,
} from '../../application/exampleMachines'
import { Button } from '../Button'

interface EmptyDiagramProps {
  onOpenExample: (example: ExampleMachine) => void
}

export function EmptyDiagram({ onOpenExample }: EmptyDiagramProps) {
  return (
    <div className="pointer-events-none absolute inset-0 grid content-center justify-items-center gap-1.5 p-4 text-center">
      <h2>Start with a state</h2>
      <p className="max-w-104 text-ink-muted">
        Double-click the canvas to place one. The first state becomes the start state.
      </p>
      <div className="pointer-events-auto mt-3 flex flex-wrap justify-center gap-2">
        <Button onClick={() => onOpenExample(endsInZeroOneDfa)}>Load a sample DFA</Button>
        <Button onClick={() => onOpenExample(endsInZeroOneNfa)}>Load a sample NFA</Button>
      </div>
    </div>
  )
}
