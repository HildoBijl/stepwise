// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import type { FocusableInputOptions } from './types.ts'
import { useFocusableInput } from './useFocusableInput.ts'

function Example(options: FocusableInputOptions) {
	const { focusProps, isFocused, focus, blur } = useFocusableInput<HTMLDivElement>(options)
	return <>
		<div {...focusProps} data-testid="field">
			<button type="button">Child</button>
		</div>
		<output>{isFocused ? 'Focused' : 'Blurred'}</output>
		<button type="button" onClick={() => focus()}>Focus</button>
		<button type="button" onClick={blur}>Blur</button>
	</>
}

afterEach(cleanup)

describe('useFocusableInput', () => {
	it('tracks focus across the target and its descendants', () => {
		render(<Example />)
		const field = screen.getByTestId('field')
		expect(field.tabIndex).toBe(0)

		fireEvent.click(screen.getByRole('button', { name: 'Focus' }))
		expect(document.activeElement).toBe(field)
		expect(screen.getByText('Focused')).toBeTruthy()

		const child = screen.getByRole('button', { name: 'Child' })
		act(() => child.focus())
		expect(screen.getByText('Focused')).toBeTruthy()

		fireEvent.click(screen.getByRole('button', { name: 'Blur' }))
		expect(document.activeElement).toBe(document.body)
		expect(screen.getByText('Blurred')).toBeTruthy()
	})

	it('supports programmatic focus outside the tab order and guards disabled focus', () => {
		const { rerender } = render(<Example disabled />)
		const field = screen.getByTestId('field')
		const button = screen.getByRole('button', { name: 'Focus' })

		expect(field.tabIndex).toBe(-1)
		fireEvent.click(button)
		expect(document.activeElement).toBe(document.body)

		rerender(<Example tabbable={false} />)
		expect(field.tabIndex).toBe(-1)
		fireEvent.click(button)
		expect(document.activeElement).toBe(field)
	})
})
