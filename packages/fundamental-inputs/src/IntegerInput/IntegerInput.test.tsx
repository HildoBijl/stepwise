// @vitest-environment jsdom

import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { type FieldValidationResult, Form, useFormStore } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'

import { IntegerInput } from '../index.ts'

type InputValues = { answer: IntegerInputValue }

function Panel() {
	const { isOpen, layout, panelProps } = useVirtualKeyboard()
	return <div {...panelProps}>{isOpen && layout}</div>
}

function KeyboardExample({ children }: { children: ReactNode }) {
	return <VirtualKeyboardProvider defaultOpen>
		<Form<InputValues> interpretInputValue={integerInputValueAdapter.interpret} onSubmit={() => {}}>{children}</Form>
		<Panel />
	</VirtualKeyboardProvider>
}

function editNatively(input: HTMLInputElement, value: string, inputType: string) {
	fireEvent(input, new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true }))
	fireEvent.input(input, { target: { value }, inputType })
}

afterEach(cleanup)

describe('IntegerInput', () => {
	it('uses English defaults outside i18n and submits the existing integer envelope', async () => {
		const onSubmit = vi.fn()
		render(<Form<InputValues> interpretInputValue={integerInputValueAdapter.interpret} onSubmit={onSubmit}>
			<IntegerInput fieldId="answer" label="Answer" prefix={<strong>x =</strong>} />
			<button type="submit">Submit</button>
		</Form>, { wrapper: VirtualKeyboardProvider })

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
			interpretInputValue={integerInputValueAdapter.interpret}
			onSubmit={onSubmit}
		>
			<IntegerInput fieldId="answer" label="Answer" placeholder="Whole number" positive />
			<button type="submit">Submit</button>
		</Form>, { wrapper: VirtualKeyboardProvider })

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

	it('can hide a stale warning while still waiting for validation on submit', async () => {
		let finishValidation!: (result: FieldValidationResult) => void
		const onSubmit = vi.fn()
		render(<Form<InputValues> interpretInputValue={integerInputValueAdapter.interpret} onSubmit={onSubmit}>
			<IntegerInput fieldId="answer" label="Answer" liveValidation={0} staleFeedback="hide" validateDomainValue={({ domainValue }) => {
				if (domainValue === 4) return { valid: false, feedback: 'Four is invalid.' }
				return new Promise(resolve => { finishValidation = resolve })
			}} />
			<button type="submit">Submit</button>
		</Form>, { wrapper: VirtualKeyboardProvider })

		const input = screen.getByRole('textbox', { name: 'Answer' })
		const submit = screen.getByRole('button', { name: 'Submit' })
		fireEvent.change(input, { target: { value: '4' } })
		fireEvent.click(submit)
		await screen.findByText('Four is invalid.')
		const editor = input.closest('.InputFrame-editor')!
		expect(editor.querySelector('svg')).toBeTruthy()

		fireEvent.change(input, { target: { value: '6' } })
		expect(input.getAttribute('aria-busy')).toBe('true')
		expect(screen.queryByText('Four is invalid.')).toBeNull()
		expect(editor.querySelector('svg')).toBeNull()

		fireEvent.click(submit)
		expect(onSubmit).not.toHaveBeenCalled()
		finishValidation({ valid: false, feedback: 'Six is invalid.' })
		await screen.findByText('Six is invalid.')
		expect(editor.querySelector('svg')).toBeTruthy()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('replaces a selection from the virtual keyboard and restores the caret', () => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /></KeyboardExample>)

		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		expect(input.inputMode).toBe('none')
		expect(screen.queryByRole('button', { name: 'Decimal separator' })).toBeNull()
		const backspace = screen.getByRole('button', { name: 'Backspace' })
		const keypad = backspace.parentElement!
		expect(getComputedStyle(keypad).gridTemplateColumns).toBe('repeat(7, 44px)')
		expect(Array.from(keypad.children, button => button.getAttribute('aria-label'))).toEqual([
			'1', '2', '3', '4', '5', 'Toggle minus sign', 'Backspace',
			'6', '7', '8', '9', '0', 'Move caret left', 'Move caret right',
		])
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

	it.each(['physical', 'virtual'])('inserts a digit after the minus sign from the far left with the %s keyboard', keyboard => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		fireEvent.change(input, { target: { value: '-23' } })
		input.setSelectionRange(0, 0)
		fireEvent.keyUp(input, { key: 'Home' })

		if (keyboard === 'physical') {
			expect(fireEvent.keyDown(input, { key: '7' })).toBe(false)
		} else {
			const seven = screen.getByRole<HTMLButtonElement>('button', { name: '7' })
			expect(seven.disabled).toBe(false)
			fireEvent.click(seven)
		}
		expect(input.value).toBe('−723')
		expect(input.selectionStart).toBe(2)
		expect(input.selectionEnd).toBe(2)
	})

	it('updates key availability after native and virtual selection changes', () => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" positive /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		const left = screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret left' })
		const right = screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret right' })
		const backspace = screen.getByRole<HTMLButtonElement>('button', { name: 'Backspace' })
		expect(left.disabled).toBe(true)
		expect(right.disabled).toBe(true)
		expect(backspace.disabled).toBe(true)
		expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Toggle minus sign' }).disabled).toBe(true)

		fireEvent.change(input, { target: { value: '12' } })
		expect(left.disabled).toBe(false)
		expect(right.disabled).toBe(true)
		expect(backspace.disabled).toBe(false)

		input.setSelectionRange(0, 0)
		fireEvent.keyUp(input, { key: 'Home' })
		expect(left.disabled).toBe(true)
		expect(right.disabled).toBe(false)
		expect(backspace.disabled).toBe(true)

		fireEvent.click(right)
		expect(input.value).toBe('12')
		expect(input.selectionStart).toBe(1)
		expect(left.disabled).toBe(false)
		expect(backspace.disabled).toBe(false)

		input.setSelectionRange(0, 2)
		fireEvent.keyUp(input, { key: 'a', ctrlKey: true })
		expect(left.disabled).toBe(false)
		expect(right.disabled).toBe(false)
		expect(backspace.disabled).toBe(false)
		fireEvent.click(backspace)
		expect(input.value).toBe('')
		expect(backspace.disabled).toBe(true)
	})

	it('groups native typing with virtual typing and groups deletion separately', () => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		editNatively(input, '1', 'insertText')
		fireEvent.click(screen.getByRole('button', { name: '2' }))
		editNatively(input, '123', 'insertText')
		editNatively(input, '12', 'deleteContentBackward')
		for (const digit of ['4', '5']) fireEvent.click(screen.getByRole('button', { name: digit }))
		expect(input.value).toBe('1245')

		for (const text of ['12', '123', '']) {
			expect(fireEvent.keyDown(input, { key: 'z', ctrlKey: true })).toBe(false)
			expect(input.value).toBe(text)
		}
		for (const text of ['123', '12', '1245']) {
			expect(fireEvent.keyDown(input, { key: 'y', ctrlKey: true })).toBe(false)
			expect(input.value).toBe(text)
		}
	})

	it('restores the original selection after undoing a native paste', () => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		act(() => input.focus())
		editNatively(input, '1234', 'insertText')
		input.setSelectionRange(1, 3, 'backward')
		editNatively(input, '194', 'insertFromPaste')
		expect(fireEvent(input, new InputEvent('beforeinput', { inputType: 'historyUndo', bubbles: true, cancelable: true }))).toBe(false)
		expect(input.value).toBe('1234')
		expect([input.selectionStart, input.selectionEnd, input.selectionDirection]).toEqual([1, 3, 'backward'])

		fireEvent.keyDown(input, { key: '-' })
		expect(input.value).toBe('−1234')
		expect([input.selectionStart, input.selectionEnd, input.selectionDirection]).toEqual([2, 4, 'backward'])
	})

	it('clears history when the form replaces the field value', () => {
		function InsertSolution() {
			const store = useFormStore()
			return <button type="button" onClick={() => store.setFieldInputValue('answer', { type: 'Integer', value: '42' })}>Insert solution</button>
		}
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /><InsertSolution /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		editNatively(input, '123', 'insertText')
		fireEvent.click(screen.getByRole('button', { name: 'Insert solution' }))
		fireEvent.keyDown(input, { key: 'z', ctrlKey: true })
		expect(input.value).toBe('42')
	})

	it('reads the settled native selection after focus without waiting for mouse-up', () => {
		render(<KeyboardExample><IntegerInput fieldId="answer" label="Answer" /></KeyboardExample>)
		const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		fireEvent.change(input, { target: { value: '12' } })
		input.setSelectionRange(0, 0)

		let readAfterFocus!: FrameRequestCallback
		const requestFrame = vi.spyOn(window, 'requestAnimationFrame').mockImplementationOnce(callback => {
			readAfterFocus = callback
			return 1
		})
		try {
			fireEvent.mouseDown(input)
			act(() => input.focus())
			const left = screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret left' })
			const right = screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret right' })
			expect(left.disabled).toBe(true)

			input.setSelectionRange(2, 2)
			act(() => readAfterFocus(0))
			expect(left.disabled).toBe(false)
			expect(right.disabled).toBe(true)
			expect(input.selectionStart).toBe(2)
		} finally {
			requestFrame.mockRestore()
			fireEvent.mouseUp(input)
		}
	})
})
