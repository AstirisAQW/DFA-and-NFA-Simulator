import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const ANY_FOLDER_ON_ANY_HOST = './'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: ANY_FOLDER_ON_ANY_HOST,
})
