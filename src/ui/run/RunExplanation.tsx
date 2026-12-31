import { CircleCheck, CircleX } from 'lucide-react'
import type { Playback } from './usePlayback'
import type { Automaton } from '../../domain/automaton'
import { explainStep, explainVerdict } from '../../domain/explainRun'
import type { Run } from '../../domain/run'

const EXPLANATION = 'flex min-h-7 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-reading'

interface RunExplanationProps {
  automaton: Automaton
  run: Run | null
  playback: Playback
}

export function RunExplanation({ automaton, run, playback }: RunExplanationProps) {
  const { step, stepNumber, isFinished } = playback

  if (run === null) {
    return (
      <p className={EXPLANATION} role="status">
        {automaton.states.length === 0
          ? 'Add a state to run a string.'
          : 'Choose a start state to run a string: select a state, then tick Start state.'}
      </p>
    )
  }
  if (step === null) {
    return (
      <p className={EXPLANATION} role="status">
        Press Play to read the string one symbol at a time.
      </p>
    )
  }
  if (isFinished) {
    const isAccepted = run.verdict === 'accepted'
    const verdictColor = isAccepted ? 'text-accepted' : 'text-rejected'
    const VerdictIcon = isAccepted ? CircleCheck : CircleX
    return (
      <p className={EXPLANATION} role="status">
        <VerdictIcon className={`size-6 ${verdictColor}`} aria-hidden />
        <strong className={verdictColor}>{isAccepted ? 'Accepted' : 'Rejected'}</strong>
        <span>{explainVerdict(automaton, run)}</span>
      </p>
    )
  }
  return (
    <p className={EXPLANATION} role="status">
      <span className="text-ink-muted tabular-nums">
        Step {stepNumber} of {run.steps.length}
      </span>
      <span>{explainStep(step)}</span>
    </p>
  )
}
