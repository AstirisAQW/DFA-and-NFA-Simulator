import { useCallback, useEffect, useState } from 'react'
import type { Run } from '../../domain/run'

export const PLAYBACK_SPEEDS = [0.5, 1, 1.5, 2, 2.5, 3] as const

const MILLISECONDS_PER_STEP_AT_NORMAL_SPEED = 1000

const NOT_STARTED = -1

export function usePlayback(run: Run | null) {
  const [playedRun, setPlayedRun] = useState(run)
  const [stepIndex, setStepIndex] = useState(NOT_STARTED)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const hasRunChanged = playedRun !== run
  if (hasRunChanged) {
    setPlayedRun(run)
    setStepIndex(NOT_STARTED)
    setIsPlaying(false)
  }

  const lastStepIndex = (run?.steps.length ?? 0) - 1
  const isFinished = run !== null && stepIndex >= lastStepIndex

  useEffect(() => {
    if (!isPlaying) return
    if (isFinished) {
      setIsPlaying(false)
      return
    }
    const timer = setTimeout(
      () => setStepIndex((index) => index + 1),
      MILLISECONDS_PER_STEP_AT_NORMAL_SPEED / speed,
    )
    return () => clearTimeout(timer)
  }, [isPlaying, isFinished, stepIndex, speed])

  const goToStep = useCallback(
    (index: number) => {
      setIsPlaying(false)
      setStepIndex(Math.max(NOT_STARTED, Math.min(index, lastStepIndex)))
    },
    [lastStepIndex],
  )

  const play = useCallback(() => {
    if (run === null) return
    if (stepIndex === NOT_STARTED || isFinished) setStepIndex(0)
    setIsPlaying(true)
  }, [run, stepIndex, isFinished])

  return {
    step: run?.steps[stepIndex] ?? null,
    stepNumber: stepIndex + 1,
    isStarted: stepIndex > NOT_STARTED,
    isPlaying,
    isFinished,
    speed,
    setSpeed,
    play,
    pause: useCallback(() => setIsPlaying(false), []),
    stepForward: useCallback(() => goToStep(stepIndex + 1), [goToStep, stepIndex]),
    stepBack: useCallback(() => goToStep(stepIndex - 1), [goToStep, stepIndex]),
    skipToResult: useCallback(() => goToStep(lastStepIndex), [goToStep, lastStepIndex]),
    reset: useCallback(() => goToStep(NOT_STARTED), [goToStep]),
  }
}

export type Playback = ReturnType<typeof usePlayback>
