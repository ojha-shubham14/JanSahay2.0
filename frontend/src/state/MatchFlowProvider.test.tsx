import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'

import { MatchFlowContext } from './matchFlowContext'
import { MatchFlowProvider } from './MatchFlowProvider'

function Probe() {
  const flow = useContext(MatchFlowContext)
  if (flow === null) {
    throw new Error('MatchFlowContext is missing')
  }

  return (
    <div>
      <output data-testid="draft">{JSON.stringify(flow.draft)}</output>
      <output data-testid="step">{flow.step}</output>
      <button
        type="button"
        onClick={() => {
          flow.setDraft({ age: '42' })
        }}
      >
        set draft
      </button>
      <button
        type="button"
        onClick={() => {
          flow.setStep(2)
        }}
      >
        set step
      </button>
    </div>
  )
}

beforeEach(() => {
  window.history.replaceState({}, '', '/match')
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('MatchFlowProvider', () => {
  it('keeps the retained state when the page inside the provider remounts', async () => {
    const user = userEvent.setup()
    const view = render(
      <MatchFlowProvider>
        <Probe key="first" />
      </MatchFlowProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'set draft' }))
    await user.click(screen.getByRole('button', { name: 'set step' }))

    expect(screen.getByTestId('draft')).toHaveTextContent('{"age":"42"}')
    expect(screen.getByTestId('step')).toHaveTextContent('2')

    view.rerender(
      <MatchFlowProvider>
        <Probe key="second" />
      </MatchFlowProvider>,
    )

    expect(screen.getByTestId('draft')).toHaveTextContent('{"age":"42"}')
    expect(screen.getByTestId('step')).toHaveTextContent('2')
  })

  it('starts empty when the provider itself remounts', async () => {
    const user = userEvent.setup()
    const first = render(
      <MatchFlowProvider>
        <Probe />
      </MatchFlowProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'set draft' }))
    await user.click(screen.getByRole('button', { name: 'set step' }))
    first.unmount()

    render(
      <MatchFlowProvider>
        <Probe />
      </MatchFlowProvider>,
    )

    expect(screen.getByTestId('draft')).toHaveTextContent('{}')
    expect(screen.getByTestId('step')).toHaveTextContent('1')
  })

  it('keeps the retained state in memory only', async () => {
    const user = userEvent.setup()
    render(
      <MatchFlowProvider>
        <Probe />
      </MatchFlowProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'set draft' }))
    await user.click(screen.getByRole('button', { name: 'set step' }))

    expect(window.localStorage.length).toBe(0)
    expect(window.sessionStorage.length).toBe(0)
  })
})
