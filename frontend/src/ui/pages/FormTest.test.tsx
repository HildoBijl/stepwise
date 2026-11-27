import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { FormTest } from './FormTest.tsx'

afterEach(cleanup)

const feedbackText = (input: HTMLElement) => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent

it('marks only the invalid factor and grades after both factors are valid', async () => {
	render(<FormTest />)

	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	const multiply = screen.getByRole('button', { name: 'Multiply' })

	fireEvent.change(first, { target: { value: '3' } })
	fireEvent.click(multiply)
	await screen.findByText('Enter a valid integer.')
	expect(first.hasAttribute('aria-invalid')).toBe(false)
	expect(second.getAttribute('aria-invalid')).toBe('true')
	expect(feedbackText(first)).toBeUndefined()

	fireEvent.change(second, { target: { value: '7' } })
	fireEvent.click(multiply)
	await waitFor(() => expect(feedbackText(second)).toContain('must be divisible by'))
})

it('shows grading for the last submitted value of each field', async () => {
	render(<FormTest />)

	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	fireEvent.change(first, { target: { value: '3' } })
	fireEvent.change(second, { target: { value: '6' } })
	expect(feedbackText(first)).toBeUndefined()

	fireEvent.click(screen.getByRole('button', { name: 'Multiply' }))
	await waitFor(() => expect(feedbackText(first)).toContain('must be even.'))
	expect(feedbackText(second)).toContain('is divisible by')

	fireEvent.change(first, { target: { value: '4' } })
	expect(feedbackText(first)).toBeUndefined()
	expect(feedbackText(second)).toContain('is divisible by')
	fireEvent.change(first, { target: { value: '3' } })
	expect(feedbackText(first)).toContain('must be even.')
})

it('validates the prime field live and fades the warning during a new check', async () => {
	render(<FormTest />)
	const first = screen.getByRole('textbox', { name: 'First number' })
	expect(screen.queryByText('Enter a prime number.')).toBeNull()

	fireEvent.change(first, { target: { value: '4' } })
	const warning = await screen.findByText('Enter a prime number.')
	const warningColor = getComputedStyle(warning).color
	expect(first.getAttribute('aria-invalid')).toBe('true')
	fireEvent.change(first, { target: { value: '5' } })
	expect(first.getAttribute('aria-busy')).toBe('true')
	expect(first.hasAttribute('aria-invalid')).toBe(false)
	expect(getComputedStyle(warning).opacity).toBe('0.3')
	const editor = first.closest('.InputFrame-editor')!
	const neutralColor = getComputedStyle(editor.querySelector('.InputFrame-outline')!).borderTopColor
	expect(neutralColor).not.toBe(warningColor)
	expect(getComputedStyle(warning).color).toBe(neutralColor)
	const iconStyle = getComputedStyle(editor.querySelector('svg')!)
	expect(iconStyle.color).toBe(neutralColor)
	expect(iconStyle.opacity).toBe('0.3')
	await waitFor(() => expect(screen.queryByText('Enter a prime number.')).toBeNull())
})
