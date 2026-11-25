import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { FormTest } from './FormTest.tsx'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

it('marks only the invalid factor and shows the product after both factors are valid', async () => {
	const alert = vi.spyOn(window, 'alert').mockImplementation(() => {})
	render(<FormTest />)

	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	const multiply = screen.getByRole('button', { name: 'Multiply' })

	fireEvent.change(first, { target: { value: '-3' } })
	fireEvent.click(multiply)
	await screen.findByText('Enter a valid integer.')
	expect(first.hasAttribute('aria-invalid')).toBe(false)
	expect(second.getAttribute('aria-invalid')).toBe('true')
	expect(alert).not.toHaveBeenCalled()

	fireEvent.change(second, { target: { value: '7' } })
	fireEvent.click(multiply)
	await waitFor(() => expect(alert).toHaveBeenCalledExactlyOnceWith(-21))
})

it('shows grading for the last submitted value of each field', async () => {
	vi.spyOn(window, 'alert').mockImplementation(() => {})
	render(<FormTest />)

	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	const feedbackText = (input: HTMLElement) => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent
	fireEvent.change(first, { target: { value: '3' } })
	fireEvent.change(second, { target: { value: '6' } })
	expect(feedbackText(first)).toBeUndefined()

	fireEvent.click(screen.getByRole('button', { name: 'Multiply' }))
	await waitFor(() => expect(feedbackText(first)).toContain('must be even.'))
	expect(feedbackText(second)).toContain('is divisible by 3.')

	fireEvent.change(first, { target: { value: '4' } })
	expect(feedbackText(first)).toBeUndefined()
	expect(feedbackText(second)).toContain('is divisible by 3.')
	fireEvent.change(first, { target: { value: '3' } })
	expect(feedbackText(first)).toContain('must be even.')
})
