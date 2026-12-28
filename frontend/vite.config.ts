/// <reference types="vitest/config" />
import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { defineConfig, type Plugin, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Site base path. Vercel serves the app at `/`; the GitHub Pages workflow
 * sets VITE_BASE_PATH=/JanSahay2.0/ to keep its project-site prefix.
 */
function resolveBasePath(): string {
  const raw = process.env.VITE_BASE_PATH?.trim() ?? ''
  const trimmed = raw.replace(/^\/+|\/+$/g, '')
  return trimmed === '' ? '/' : `/${trimmed}/`
}

/**
 * GitHub Pages serves static files only. Copy the built SPA shell to
 * 404.html so direct loads and refreshes on nested routes boot the app, whose
 * History-API router renders the right page (or its not-found fallback).
 */
function pagesSpaFallbackPlugin(): Plugin {
  let outDir = ''
  let writeOutput = true

  return {
    name: 'jansahay-pages-404-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      writeOutput = config.build.write !== false
    },
    closeBundle() {
      if (!writeOutput) {
        return
      }
      const indexPath = resolve(outDir, 'index.html')
      if (existsSync(indexPath)) {
        copyFileSync(indexPath, resolve(outDir, '404.html'))
      }
    },
  }
}

function assertProductionApiBaseUrl(): void {
  // Vitest invokes Vite's build API directly for CSS/bundle checks; only the
  // real production build command requires the deployed backend URL.
  if (process.env.VITEST) {
    return
  }
  const value = process.env.VITE_API_BASE_URL?.trim() ?? ''
  if (value === '') {
    throw new Error(
      'VITE_API_BASE_URL is required for production builds. ' +
        'Set it to the deployed backend API base URL (for example ' +
        'https://your-backend.example/api/v1) before running npm run build.',
    )
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  if (command === 'build') {
    assertProductionApiBaseUrl()
  }

  const base = resolveBasePath()
  const plugins: PluginOption[] = [react(), tailwindcss()]
  if (base !== '/') {
    plugins.push(pagesSpaFallbackPlugin())
  }

  return {
    base,
    plugins,
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      testTimeout: 15000,
    },
  }
})
