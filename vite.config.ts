import { defineConfig } from 'vite'
import path from 'path'
import fs from "node:fs"

const keyPath = "C:/Certs/localhost+1-key.pem"
const certPath = "C:/Certs/localhost+1.pem"
const hasLocalCerts = fs.existsSync(keyPath) && fs.existsSync(certPath)

// https://vite.dev/config/
export default defineConfig({
  base: "/phone-catch/",
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: hasLocalCerts ? {
    host: true,
    https: {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }
  } : undefined
})