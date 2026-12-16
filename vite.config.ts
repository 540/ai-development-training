import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { fakeFuelEconomyApi } from './fake-api/fakeFuelEconomyApi'

export default defineConfig({
  plugins: [react(), fakeFuelEconomyApi()],
})
