import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// The skeleton handoff holds fast results for 600 ms and tests also cover
// slow responses. Give async assertions room to wait for the real content.
configure({ asyncUtilTimeout: 5000 })

// jsdom does not implement scrolling. The route scroll policy owns every
// viewport move, and tests that assert those calls spy on this stub.
Object.defineProperty(window, 'scrollTo', {
  configurable: true,
  writable: true,
  value: () => undefined,
})

afterEach(() => {
  cleanup()
})
