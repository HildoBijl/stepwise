// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { InputFrame } from '../index.ts'

afterEach(cleanup)

describe('InputFrame', () => {
	it('associates the label with a native control', () => {
		render(<InputFrame label="Answer" htmlFor="answer">
			<input id="answer" />
		</InputFrame>)

		expect(screen.getByRole('textbox', { name: 'Answer' }).id).toBe('answer')
	})

	it('labels a custom editor and leaves room for taller contents', () => {
		render(<InputFrame label="Expression" labelId="expression-label">
			<div role="textbox" aria-labelledby="expression-label" aria-multiline="true">Expression editor</div>
		</InputFrame>)

		const editor = screen.getByRole('textbox', { name: 'Expression' })
		const style = getComputedStyle(editor.parentElement!)
		expect(style.minHeight).toBe('40px')
		expect(style.height).toBe('auto')
	})

	it('floats a filled editor’s label into the outline legend', () => {
		const { rerender } = render(<InputFrame label="Answer" htmlFor="answer">
			<input id="answer" />
		</InputFrame>)
		const label = screen.getByText('Answer')
		expect(label.closest('legend')).toBeTruthy()
		expect(getComputedStyle(label).position).toBe('absolute')

		rerender(<InputFrame label="Answer" htmlFor="answer" filled>
			<input id="answer" defaultValue="42" />
		</InputFrame>)
		expect(getComputedStyle(label).position).toBe('static')
	})

	it('uses the same error color for the outline and the described feedback', () => {
		const { container } = render(<InputFrame invalid feedback="Enter an integer" feedbackId="answer-feedback">
			<input aria-label="Answer" aria-invalid="true" aria-describedby="answer-feedback" />
		</InputFrame>)

		const outline = container.querySelector('fieldset')!
		const feedback = screen.getByText('Enter an integer')
		expect(screen.getByRole('textbox', { description: 'Enter an integer' })).toBeTruthy()
		expect(getComputedStyle(outline).borderTopColor).toBe(getComputedStyle(feedback).color)
	})
})
