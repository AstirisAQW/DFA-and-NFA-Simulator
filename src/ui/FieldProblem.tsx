import type { EditProblem } from '../application/machineEditor'

interface FieldProblemProps {
  id: string
  problem: EditProblem
  spacing?: string
}

export function FieldProblem({ id, problem, spacing = 'mt-2' }: FieldProblemProps) {
  if (problem === null) return null
  return (
    <p id={id} className={`text-small text-rejected ${spacing}`} role="alert">
      {problem}
    </p>
  )
}
