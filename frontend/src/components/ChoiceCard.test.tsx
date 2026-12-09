import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChoiceCard } from './ChoiceCard'

function cardFor(title: string): Element {
  const card = screen.getByText(title).closest('section')
  if (card === null) {
    throw new Error('ChoiceCard did not render a section')
  }
  return card
}

describe('ChoiceCard 3D surface', () => {
  it('gives an enabled card the shared surface and the interactive lift', () => {
    render(<ChoiceCard title="Schemes" description="Find a scheme" />)

    const card = cardFor('Schemes')
    expect(card).toHaveClass('card-3d')
    expect(card).toHaveClass('card-3d--interactive')
    expect(card).not.toHaveAttribute('aria-disabled')
  })

  it('keeps a disabled card static: no interactive class, no lift', () => {
    render(
      <ChoiceCard title="Coming soon" description="Later" disabled />,
    )

    const card = cardFor('Coming soon')
    expect(card).toHaveClass('card-3d')
    expect(card).toHaveClass('choice-card--disabled')
    expect(card).not.toHaveClass('card-3d--interactive')
    expect(card).toHaveAttribute('aria-disabled', 'true')
  })
})
