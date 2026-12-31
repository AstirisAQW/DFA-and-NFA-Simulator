import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/atkinson-hyperlegible-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { browserMachineFiles } from './infrastructure/browserMachineFiles'
import { browserWorkspaceStore } from './infrastructure/browserWorkspaceStore'
import { App } from './ui/App'
import './ui/styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App workspaceStore={browserWorkspaceStore} machineFiles={browserMachineFiles} />
  </StrictMode>,
)
