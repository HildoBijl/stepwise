import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { useVirtualKeyboardTarget } from '@step-wise/input-components'

import { PageVirtualKeyboard } from './PageVirtualKeyboard.tsx'

function KeyboardTarget() {
	const target = useVirtualKeyboardTarget<HTMLInputElement>({ onKeyPress: () => {} })
	return <input aria-label="Keyboard target" {...target} />
}

function renderKeyboard() {
	return render(<PageVirtualKeyboard><KeyboardTarget /></PageVirtualKeyboard>)
}

afterEach(() => {
	cleanup()
	window.localStorage.removeItem('keyboardStatus')
})

it('falls back to the default for a saved string and stores the next toggle as a boolean', () => {
	window.localStorage.setItem('keyboardStatus', 'open')
	renderKeyboard()
	act(() => screen.getByRole('textbox', { name: 'Keyboard target' }).focus())
	const toggle = screen.getByRole('button', { name: 'Keyboard' })
	expect(toggle.getAttribute('aria-expanded')).toBe('false')
	fireEvent.click(toggle)
	expect(toggle.getAttribute('aria-expanded')).toBe('true')
	expect(window.localStorage.getItem('keyboardStatus')).toBe('true')
})

it('defaults to open on narrow screens and restores an explicit choice after remounting', () => {
	const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
	Object.defineProperty(window, 'matchMedia', {
		configurable: true,
		value: (query: string) => ({ matches: query === '(max-width:800px)', addEventListener: vi.fn(), removeEventListener: vi.fn() }),
	})
	try {
		const page = renderKeyboard()
		act(() => screen.getByRole('textbox', { name: 'Keyboard target' }).focus())
		const toggle = screen.getByRole('button', { name: 'Keyboard' })
		expect(toggle.getAttribute('aria-expanded')).toBe('true')
		expect(window.localStorage.getItem('keyboardStatus')).toBeNull()
		fireEvent.click(toggle)
		page.unmount()

		renderKeyboard()
		act(() => screen.getByRole('textbox', { name: 'Keyboard target' }).focus())
		expect(screen.getByRole('button', { name: 'Keyboard' }).getAttribute('aria-expanded')).toBe('false')
	} finally {
		cleanup()
		if (matchMedia) Object.defineProperty(window, 'matchMedia', matchMedia)
		else Reflect.deleteProperty(window, 'matchMedia')
	}
})
