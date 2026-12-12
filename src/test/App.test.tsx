import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'

let reducedMotion: boolean
let motionListeners: Set<() => void>

function changePreference(matches: boolean) {
  reducedMotion = matches
  act(() => motionListeners.forEach((listener) => listener()))
}

beforeEach(() => {
  reducedMotion = false
  motionListeners = new Set()
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') ? reducedMotion : true,
    addEventListener: (_type: string, listener: () => void) => motionListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => motionListeners.delete(listener),
  }))
})

describe('Golden Hour landing page', () => {
  it('introduces the family and links to their section', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /A little wild\..*A lot of home\./,
    )
    for (const name of ['Kim', 'Isa', 'Maya', 'Nicolas']) {
      expect(screen.getByRole('heading', { name, level: 3 })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: /Meet our family/ })).toHaveAttribute('href', '#family')
  })

  it('toggles blue hour independently of paused motion', async () => {
    const user = userEvent.setup()
    render(<App />)
    const hour = screen.getByRole('button', { name: 'Blue hour', pressed: false })
    await user.click(screen.getByRole('button', { name: 'Pause motion' }))
    await user.click(hour)
    expect(hour).toHaveAttribute('aria-pressed', 'true')
    const resume = screen.getByRole('button', { name: 'Resume motion' })
    expect(resume).not.toHaveAttribute('aria-pressed')
    await user.click(hour)
    await user.click(resume)
    expect(hour).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Pause motion' })).not.toHaveAttribute('aria-pressed')
  })

  it('honors reduced motion at startup and when the preference changes', async () => {
    reducedMotion = true
    const { unmount } = render(<App />)
    expect(screen.getByRole('button', { name: 'Reduced motion' })).toBeDisabled()
    changePreference(false)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Pause motion' }))
    changePreference(true)
    expect(screen.getByRole('button', { name: 'Reduced motion' })).toBeDisabled()
    changePreference(false)
    expect(screen.getByRole('button', { name: 'Resume motion' })).toBeEnabled()
    unmount()
    expect(motionListeners.size).toBe(0)
  })
})
