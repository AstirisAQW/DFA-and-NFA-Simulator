import type { Playback } from './usePlayback'
import type { Automaton } from '../../domain/automaton'
import type { Run } from '../../domain/run'
import { FULL_WIDTH_FIELD } from '../fields'
import { InputTape } from './InputTape'
import { PlaybackControls } from './PlaybackControls'
import { RunExplanation } from './RunExplanation'

const WHITESPACE_AND_EPSILON = /[\sε]/g

const LONGEST_RESPONSIVE_INPUT = 1000

interface RunBarProps {
  automaton: Automaton
  input: string
  onChangeInput: (input: string) => void
  run: Run | null
  playback: Playback
}

export function RunBar({ automaton, input, onChangeInput, run, playback }: RunBarProps) {
  return (
    <section
      className="grid grid-cols-[36.5rem_minmax(0,1fr)] gap-x-6 gap-y-2 border-t border-line p-3 narrow:grid-cols-[minmax(0,1fr)]"
      aria-label="Run a string"
    >
      <div className="grid min-w-0 gap-2">
        <div className="flex flex-wrap gap-2">
          <label className="flex flex-[1_1_11rem] items-center gap-2 font-semibold phone:basis-full">
            <span>Input</span>
            <input
              className={`${FULL_WIDTH_FIELD} font-notation`}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={LONGEST_RESPONSIVE_INPUT}
              value={input}
              placeholder="Empty string (ε)"
              onChange={(event) =>
                onChangeInput(event.target.value.replace(WHITESPACE_AND_EPSILON, ''))
              }
              onKeyDown={(event) => event.key === 'Enter' && playback.play()}
            />
          </label>
          <PlaybackControls playback={playback} canRun={run !== null} />
        </div>
        <InputTape symbols={[...input]} step={playback.step} />
      </div>
      <div className="grid h-20 content-center-safe overflow-y-auto narrow:h-14 narrow:content-start phone:h-auto phone:min-h-14">
        <RunExplanation automaton={automaton} run={run} playback={playback} />
      </div>
    </section>
  )
}
