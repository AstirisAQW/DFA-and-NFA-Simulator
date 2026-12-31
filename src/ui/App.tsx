import { useCallback, useEffect, useMemo, useState } from 'react'
import { secondToLastIsOne, type ExampleMachine } from '../application/exampleMachines'
import type { ExportFormat, MachineFiles } from '../application/machineFiles'
import type { WorkspaceStore } from '../application/workspaceStore'
import { runAutomaton } from '../domain/run'
import { Diagram } from './diagram/Diagram'
import { describeHighlight } from './diagram/highlight'
import { Header } from './header/Header'
import { Notice } from './header/Notice'
import { SidePanel } from './panel/SidePanel'
import { RunBar } from './run/RunBar'
import { usePlayback } from './run/usePlayback'
import { keepIfPresent, type Selection } from './selection'
import { useBeforeEveryPress } from './useBeforeEveryPress'
import { useMachineEditor } from './useMachineEditor'
import { useShortcuts } from './useShortcuts'

interface AppProps {
  workspaceStore: WorkspaceStore
  machineFiles: MachineFiles
}

export function App({ workspaceStore, machineFiles }: AppProps) {
  const [initialWorkspace] = useState(
    () =>
      workspaceStore.load() ?? {
        machine: secondToLastIsOne.machine,
        input: secondToLastIsOne.sampleInput,
      },
  )
  const editor = useMachineEditor(initialWorkspace)
  const { machine, input, commands } = editor
  const { automaton } = machine

  const [requestedSelection, setSelection] = useState<Selection>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isPanelVisible, setIsPanelVisible] = useState(true)
  const [openedCount, setOpenedCount] = useState(0)

  const selection = keepIfPresent(requestedSelection, automaton)
  const run = useMemo(() => runAutomaton(automaton, input), [automaton, input])
  const playback = usePlayback(run)
  const highlight = describeHighlight(playback.step, playback.isFinished ? run : null)

  useEffect(() => workspaceStore.save({ machine, input }), [workspaceStore, machine, input])

  const clearNotice = useCallback(() => setNotice(null), [])
  useBeforeEveryPress(clearNotice)
  const removeSelection = () => {
    if (selection?.type === 'state') commands.removeState(selection.state)
    if (selection?.type === 'edge') commands.disconnectStates(selection.from, selection.to)
    setSelection(null)
  }

  useShortcuts({
    'mod+z': editor.undo,
    'mod+shift+z': editor.redo,
    'mod+y': editor.redo,
    delete: removeSelection,
    backspace: removeSelection,
    space: playback.isPlaying ? playback.pause : playback.play,
    arrowleft: playback.stepBack,
    arrowright: playback.stepForward,
  })

  const showOpenedMachine = () => {
    setSelection(null)
    setNotice(null)
    setOpenedCount((count) => count + 1)
  }

  const openExample = (example: ExampleMachine) => {
    editor.openExample({ machine: example.machine, input: example.sampleInput })
    showOpenedMachine()
  }

  const openFile = async (file: File) => {
    const opened = await machineFiles.open(file)
    if (!opened.ok) {
      setNotice(opened.reason)
      return
    }
    editor.openMachine(opened.value)
    showOpenedMachine()
  }

  const exportMachine = async (format: ExportFormat) => {
    const exported = await machineFiles.export(machine, format)
    setNotice(exported.ok ? null : exported.reason)
  }

  return (
    <div className="flex h-dvh flex-col phone:h-auto">
      <Header
        kind={automaton.kind}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        hasStates={automaton.states.length > 0}
        isPanelVisible={isPanelVisible}
        onChangeKind={(kind) => setNotice(commands.changeKind(kind))}
        onUndo={editor.undo}
        onRedo={editor.redo}
        onOpenExample={openExample}
        onOpenFile={openFile}
        onExport={exportMachine}
        onClear={commands.clear}
        onTogglePanel={() => setIsPanelVisible((isVisible) => !isVisible)}
      />
      <div className="flex min-h-0 flex-1 phone:flex-col">
        <main className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] phone:flex phone:flex-col">
          {notice && <Notice message={notice} onDismiss={clearNotice} />}
          <Diagram
            machine={machine}
            commands={commands}
            selection={selection}
            onSelect={setSelection}
            onRemoveSelection={removeSelection}
            onProblem={setNotice}
            onOpenExample={openExample}
            highlight={highlight}
            openedCount={openedCount}
          />
          <RunBar
            automaton={automaton}
            input={input}
            onChangeInput={editor.changeInput}
            run={run}
            playback={playback}
          />
        </main>
        {isPanelVisible && (
          <SidePanel
            automaton={automaton}
            commands={commands}
            selection={selection}
            onSelect={setSelection}
            onRemoveSelection={removeSelection}
            onProblem={setNotice}
            step={playback.step}
          />
        )}
      </div>
    </div>
  )
}
