import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(() => {
  const currentDir = import.meta.dirname || process.cwd()
  const rootEnv = path.resolve(currentDir, '.env')
  const srcEnv = path.resolve(currentDir, 'src', '.env')
  const envDir = fs.existsSync(rootEnv) ? currentDir : fs.existsSync(srcEnv) ? path.resolve(currentDir, 'src') : currentDir

  return {
    envDir,
    plugins: [react()],
  }
})
