import { Pause, Play, RotateCcw, SkipForward, StepBack, StepForward } from 'lucide-react'
import { PLAYBACK_SPEEDS, type Playback } from './usePlayback'
import { Button } from '../Button'
import { FULL_WIDTH_FIELD } from '../fields'
import { IconButton } from '../IconButton'

interface PlaybackControlsProps {
  playback: Playback
  canRun: boolean
}

export function PlaybackControls({ playback, canRun }: PlaybackControlsProps) {
  return (
    <div className="flex gap-1.5 phone:w-full phone:flex-wrap" role="group" aria-label="Playback">
      <Button
        look="primary"
        className="min-w-23 phone:flex-[1_0_100%]"
        title={playback.isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        disabled={!canRun}
        onClick={playback.isPlaying ? playback.pause : playback.play}
      >
        {playback.isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
        {playback.isPlaying ? 'Pause' : 'Play'}
      </Button>
      <IconButton
        className="phone:flex-1"
        label="Step back"
        Icon={StepBack}
        title="Step back (←)"
        disabled={!playback.isStarted}
        onClick={playback.stepBack}
      />
      <IconButton
        className="phone:flex-1"
        label="Step forward"
        Icon={StepForward}
        title="Step forward (→)"
        disabled={!canRun || playback.isFinished}
        onClick={playback.stepForward}
      />
      <IconButton
        className="phone:flex-1"
        label="Skip to result"
        Icon={SkipForward}
        disabled={!canRun || playback.isFinished}
        onClick={playback.skipToResult}
      />
      <IconButton
        className="phone:flex-1"
        label="Reset run"
        Icon={RotateCcw}
        disabled={!playback.isStarted}
        onClick={playback.reset}
      />
      <label className="w-18" title="Playback speed">
        <span className="sr-only">Playback speed</span>
        <select
          className={FULL_WIDTH_FIELD}
          value={playback.speed}
          onChange={(event) => playback.setSpeed(Number(event.target.value))}
        >
          {PLAYBACK_SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
