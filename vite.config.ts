import { defineConfig } from 'vite'
import path from 'path'
import fs from "node:fs"
import {VitePWA} from "vite-plugin-pwa"

const keyPath = "C:/Certs/localhost+1-key.pem"
const certPath = "C:/Certs/localhost+1.pem"
const hasLocalCerts = fs.existsSync(keyPath) && fs.existsSync(certPath)

export default defineConfig({
  plugins: [
    VitePWA({
      scope: "/Phone-Catch/",
      registerType: "autoUpdate",
      includeAssets: ["192x192_Icon.png", "512x512_Icon.png"],
      manifest: {
        name: "Phone Catch",
        short_name: "Phone Catch",
        description: "Throw phone in air to get high score",
        theme_color: "#0f172a",
        background_color: "#0f172a",
        display: "standalone",
        start_url: "/Phone-Catch/",
        icons: [
          {
            src: "./192x192_Icon.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          }, 
          {
            src: "./512x512_Icon.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          }
        ]
      },
      devOptions: {
        enabled: true
      }
    })
  ],
  
  base: "/Phone-Catch/",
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