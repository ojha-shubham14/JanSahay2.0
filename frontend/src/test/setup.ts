import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// The searching overlay deliberately holds results for 2500 ms, which is
// longer than Testing Library's 1000 ms default. Assertions stay unchanged;
// this only gives the new intentional wait room to finish.
configure({ asyncUtilTimeout: 5000 })

// jsdom has no canvas backend, so every render of the pointer glow would log
// "Not implemented" to the console. The component treats a null 2d context as
// "draw nothing", which is the same path an old browser takes, so stubbing it
// here keeps the test output readable instead of hiding a real problem.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  configurable: true,
  writable: true,
  value: () => null,
})

afterEach(() => {
  cleanup()
})
