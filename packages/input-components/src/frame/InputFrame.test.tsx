// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { InputFrame } from '../index.ts'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('InputFrame', () => {
	it('associates the label with a native control', () => {
		render(<InputFrame label="Answer" htmlFor="answer">
			<input id="answer" />
		</InputFrame>)

		expect(screen.getByRole('textbox', { name: 'Answer' }).id).toBe('answer')
		const labelStyle = getComputedStyle(screen.getByText('Answer').closest('label')!)
		expect(labelStyle.cursor).toBe('text')
		expect(labelStyle.userSelect).toBe('none')
	})

	it('labels a custom editor and leaves room for taller contents', () => {
		render(<InputFrame label="Expression" labelId="expression-label">
			<div role="textbox" aria-labelledby="expression-label" aria-multiline="true">Expression editor</div>
		</InputFrame>)

		const editor = screen.getByRole('textbox', { name: 'Expression' })
		const style = getComputedStyle(editor.closest('.InputFrame-editor')!)
		expect(style.minHeight).toBe('44.8px')
		expect(style.height).toBe('auto')
	})

	it('places the prefix beside the editor and keeps feedback in the editor column', () => {
		render(<InputFrame prefix={<strong>x =</strong>} fullWidth label="Answer" htmlFor="answer" feedback="Enter an integer">
			<input id="answer" />
		</InputFrame>)

		const prefix = screen.getByText('x =').parentElement!
		const editor = screen.getByRole('textbox', { name: 'Answer' }).closest('.InputFrame-editor')!.parentElement!
		const feedback = screen.getByText('Enter an integer')
		expect(getComputedStyle(prefix.parentElement!).width).toBe('100%')
		expect(prefix.nextElementSibling).toBe(editor)
		expect(getComputedStyle(prefix).gridColumn).toBe('1')
		expect(getComputedStyle(prefix).userSelect).toBe('none')
		expect(getComputedStyle(editor).gridColumn).toBe('2')
		expect(getComputedStyle(feedback).gridColumn).toBe('2')
	})

	it('keeps the same label element and animates its transform when the editor is filled', () => {
		const { rerender } = render(<InputFrame label="Answer" htmlFor="answer">
			<input id="answer" />
		</InputFrame>)
		const label = screen.getByText('Answer').closest('label')!
		expect(getComputedStyle(label).transform).toBe('translateY(-50%) scale(1)')

		rerender(<InputFrame label="Answer" htmlFor="answer" filled>
			<input id="answer" defaultValue="42" />
		</InputFrame>)
		expect(screen.getByText('Answer').closest('label')).toBe(label)
		expect(getComputedStyle(label).transform).toBe('translateY(-50%) scale(0.75)')
		expect(getComputedStyle(label).transition).toContain('transform 200ms')
	})

	it('keeps long labels in the field and allows more space when floating', () => {
		const text = 'A very long label'
		vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(300)
		const clientWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(250)
		const { rerender } = render(<InputFrame label={text} htmlFor="answer">
			<input id="answer" />
		</InputFrame>)

		const label = screen.getByText(text).closest('label')!
		const track = label.parentElement!
		const slot = label.parentElement!.parentElement!
		const restingWidth = getComputedStyle(track).maxWidth
		expect(getComputedStyle(slot).position).toBe('absolute')
		expect(getComputedStyle(slot).overflowX).toBe('clip')
		expect(getComputedStyle(slot).overflowY).toBe('visible')
		expect(getComputedStyle(label.firstElementChild!).whiteSpace).toBe('nowrap')
		expect(getComputedStyle(label.firstElementChild!).textOverflow).toBe('ellipsis')
		expect(label.getAttribute('data-truncated')).toBe('true')
		expect(label.title).toBe(text)

		clientWidth.mockReturnValue(333)
		rerender(<InputFrame label={text} htmlFor="answer" filled>
			<input id="answer" defaultValue="42" />
		</InputFrame>)
		expect(getComputedStyle(track).maxWidth).not.toBe(restingWidth)
		expect(getComputedStyle(slot).position).toBe('absolute')
		expect(label.hasAttribute('data-truncated')).toBe(false)
		expect(label.title).toBe('')
		expect(screen.getByRole('textbox', { name: text }).id).toBe('answer')
	})

	it('offers the full floating label when it is still truncated', () => {
		const text = 'An exceptionally long label that cannot fit on the border'
		vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(500)
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(333)
		render(<InputFrame label={text} labelId="answer-label" filled>
			<div role="textbox" aria-labelledby="answer-label" />
		</InputFrame>)
		const label = document.getElementById('answer-label')!
		expect(label.getAttribute('data-truncated')).toBe('true')
		expect(label.title).toBe(text)
		expect(getComputedStyle(label).pointerEvents).toBe('auto')
		expect(screen.getByRole('textbox', { name: text })).toBeTruthy()
	})

	it('uses a neutral outline and colors the outline and feedback together when a tone is provided', () => {
		const { container, rerender } = render(<InputFrame label="Answer" htmlFor="answer">
			<input id="answer" />
		</InputFrame>)
		const input = screen.getByRole('textbox', { name: 'Answer' })
		const outline = container.querySelector('.InputFrame-outline')!
		const label = screen.getByText('Answer').closest('label')!
		const neutralColor = getComputedStyle(outline).borderTopColor
		const restingLabelColor = getComputedStyle(label).color
		expect(neutralColor).toBe('rgba(0, 0, 0, 0.6)')

		rerender(<InputFrame label="Answer" htmlFor="answer" feedbackTone="warning" feedback="Enter an integer" feedbackId="answer-feedback">
			<input id="answer" aria-invalid="true" aria-describedby="answer-feedback" />
		</InputFrame>)
		const feedback = screen.getByText('Enter an integer')
		expect(screen.getByRole('textbox', { description: 'Enter an integer' })).toBe(input)
		const warningColor = getComputedStyle(feedback).color
		expect(warningColor).not.toBe(neutralColor)
		expect(getComputedStyle(outline).borderTopColor).toBe(warningColor)
		expect(getComputedStyle(outline).color).toBe(warningColor)
		expect(getComputedStyle(label).color).toBe(restingLabelColor)
		expect(getComputedStyle(label).opacity).toBe('0.3')
		const icon = input.parentElement!.nextElementSibling!
		expect(icon.tagName).toBe('svg')
		expect(getComputedStyle(icon).color).toBe(warningColor)
		expect(getComputedStyle(icon).fontSize).toBe('22.4px')

		rerender(<InputFrame label="Answer" htmlFor="answer" filled feedbackTone="warning">
			<input id="answer" defaultValue="1" />
		</InputFrame>)
		expect(getComputedStyle(label).color).toBe(warningColor)
		expect(getComputedStyle(label).opacity).toBe('1')
	})

	it('hides stale feedback while continuing to show current feedback', () => {
		function Frame({ stale }: { stale: boolean }) {
			return <InputFrame feedbackTone="warning" feedback="Try again" feedbackStale={stale} staleFeedback="hide">
				<input aria-label="Answer" />
			</InputFrame>
		}
		const { container, rerender } = render(<Frame stale />)
		expect(screen.queryByText('Try again')).toBeNull()
		expect(container.querySelector('svg')).toBeNull()

		rerender(<Frame stale={false} />)
		expect(screen.getByText('Try again')).toBeTruthy()
		expect(container.querySelector('svg')).toBeTruthy()
	})

	it('restarts the warning animation on a new flash and clears it when the animation ends', () => {
		function Frame({ warningFlashKey }: { warningFlashKey?: number }) {
			return <InputFrame warningFlashKey={warningFlashKey}><input aria-label="Answer" /></InputFrame>
		}
		const { container, rerender } = render(<Frame />)
		const flash = () => container.querySelector('.InputFrame-warningFlash')
		const field = screen.getByRole('textbox').closest('.InputFrame-editor')!.parentElement!
		expect(flash()).toBeNull()

		rerender(<Frame warningFlashKey={1} />)
		const firstFlash = flash()!
		expect(firstFlash.getAttribute('aria-hidden')).toBe('true')
		expect(getComputedStyle(firstFlash).backgroundColor).toMatch(/^rgba\(.+, 0\.\d+\)$/)
		const firstAnimation = getComputedStyle(field).animation
		expect(firstAnimation).toContain('InputFrame-warningColor-')

		rerender(<Frame warningFlashKey={2} />)
		expect(flash()).toBeTruthy()
		expect(flash()).not.toBe(firstFlash)
		expect(getComputedStyle(field).animation).not.toBe(firstAnimation)

		// jsdom has no AnimationEvent constructor, so React listens for the prefixed event.
		fireEvent(field, new Event('webkitAnimationEnd', { bubbles: true }))
		expect(flash()).toBeNull()
	})
})
