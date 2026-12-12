import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  // Import the arena images through Vite so the standalone game includes them.
  publicDir: false,
  plugins: [viteSingleFile()],
})
