import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// The searching overlay deliberately holds results for 2500 ms, which is
// longer than Testing Library's 1000 ms default. Assertions stay unchanged;
// this only gives the new intentional wait room to finish.
configure({ asyncUtilTimeout: 5000 })

afterEach(() => {
  cleanup()
})
