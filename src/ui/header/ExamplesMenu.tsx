import { BookOpen } from 'lucide-react'
import { exampleMachines, type ExampleMachine } from '../../application/exampleMachines'
import { HeaderMenu, HeaderMenuItem } from './HeaderMenu'

interface ExamplesMenuProps {
  onOpenExample: (example: ExampleMachine) => void
}

const EXAMPLE_GROUPS = (['DFA', 'NFA'] as const).map((kind) => ({
  kind,
  examples: exampleMachines.filter(({ machine }) => machine.automaton.kind === kind),
}))

export function ExamplesMenu({ onOpenExample }: ExamplesMenuProps) {
  return (
    <HeaderMenu id="examples-menu" label="Examples" Icon={BookOpen}>
      {EXAMPLE_GROUPS.map(({ kind, examples }) => (
        <section
          key={kind}
          className="not-first:mt-1.5 not-first:border-t not-first:border-line"
          aria-labelledby={`${kind}-examples`}
        >
          <h2 id={`${kind}-examples`} className="px-2.5 pt-2 pb-1 text-small text-ink-muted">
            {kind} samples
          </h2>
          <ul>
            {examples.map((example) => (
              <HeaderMenuItem
                key={example.id}
                title={example.title}
                description={example.language}
                onChoose={() => onOpenExample(example)}
              />
            ))}
          </ul>
        </section>
      ))}
    </HeaderMenu>
  )
}
