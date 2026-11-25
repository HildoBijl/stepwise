// @vitest-environment jsdom

import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Form } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'

import { IntegerInput } from '../index.ts'

type InputValues = { answer: IntegerInputValue }
const interpretInput = ({ answer }: InputValues) => ({ answer: integerInputValueAdapter.interpret(answer) })

function Panel() {
	const { isOpen, layout, panelProps } = useVirtualKeyboard()
	return <div {...panelProps}>{isOpen && layout}</div>
}

afterEach(cleanup)

describe('IntegerInput', () => {
	it('uses English defaults outside i18n and submits the existing integer envelope', async () => {
		const onSubmit = vi.fn()
		render(<Form interpretInput={interpretInput} onSubmit={onSubmit}>
			<IntegerInput fieldId="answer" label="Answer" prefix={<strong>x =</strong>} />
			<button type="submit">Submit</button>
		</Form>)

		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		expect(input.style.fontFamily).toContain('KaTeX_Main')
		expect(input.style.fontSize).toBe('1.1em')
		expect(screen.getByText('x =')).toBeTruthy()
		expect(input.placeholder).toBe('Enter an integer')
		const submit = screen.getByRole('button', { name: 'Submit' })
		fireEvent.click(submit)
		await screen.findByText('Enter a valid integer.')
		expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('Enter a valid integer.').id)

		fireEvent.change(input, { target: { value: '3.5' } })
		expect(input.value).toBe('')
		fireEvent.change(input, { target: { value: '-42' } })
		expect(input.value).toBe('−42')
		fireEvent.change(input, { target: { value: '−43' } })
		expect(input.value).toBe('−43')
		expect(screen.queryByText('Enter a valid integer.')).toBeNull()
		fireEvent.click(submit)
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: { answer: { type: 'Integer', value: '-43' } },
			domainValues: { answer: -43 },
		})))
	})

	it('validates a previously stored negative value in positive mode and accepts zero', async () => {
		const onSubmit = vi.fn()
		render(<Form<InputValues>
			initialInputValues={{ answer: { type: 'Integer', value: '-4' } }}
			interpretInput={interpretInput}
			onSubmit={onSubmit}
		>
			<IntegerInput fieldId="answer" label="Answer" placeholder="Whole number" positive />
			<button type="submit">Submit</button>
		</Form>)

		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		expect(input.placeholder).toBe('Whole number')
		expect(input.value).toBe('−4')
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await screen.findByText('Enter zero or a positive integer.')
		expect(onSubmit).not.toHaveBeenCalled()

		fireEvent.change(input, { target: { value: '0' } })
		fireEvent.keyDown(input, { key: '-' })
		expect(input.value).toBe('0')
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ domainValues: { answer: 0 } })))
	})

	it('replaces a selection from the virtual keyboard and restores the caret', () => {
		function Example({ children }: { children: ReactNode }) {
			return <VirtualKeyboardProvider defaultOpen>
				<Form interpretInput={interpretInput} onSubmit={() => {}}>{children}</Form>
				<Panel />
			</VirtualKeyboardProvider>
		}
		render(<Example><IntegerInput fieldId="answer" label="Answer" virtualKeyboard /></Example>)

		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		fireEvent.change(input, { target: { value: '123' } })
		input.setSelectionRange(1, 2)

		fireEvent.click(screen.getByRole('button', { name: '9' }))
		expect(input.value).toBe('193')
		expect(input.selectionStart).toBe(2)
		fireEvent.click(screen.getByRole('button', { name: 'Backspace' }))
		expect(input.value).toBe('13')
		expect(input.selectionStart).toBe(1)
		fireEvent.keyDown(input, { key: '-' })
		expect(input.value).toBe('−13')
		expect(input.selectionStart).toBe(2)
	})
})
