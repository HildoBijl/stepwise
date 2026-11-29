// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material'
import { afterEach, expect, it, vi } from 'vitest'

import { Form } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { type PrecisionNumberInputValue, precisionNumberInputValueAdapter } from '@step-wise/physics-value-types'

import { type PrecisionNumberInputProps, PrecisionNumberInput } from './PrecisionNumberInput.tsx'

function KeyboardPanel() {
	const { layout, panelProps } = useVirtualKeyboard()
	return <div {...panelProps}>{layout}</div>
}

function renderEditor(props: Partial<PrecisionNumberInputProps> = {}, value: PrecisionNumberInputValue['value'] = {}) {
	const onSubmit = vi.fn()
	render(<ThemeProvider theme={createTheme()}>
		<VirtualKeyboardProvider defaultOpen>
			<Form<{ answer: PrecisionNumberInputValue }> initialInputValues={{ answer: { type: 'PrecisionNumber', value } }}
				interpretInputValue={precisionNumberInputValueAdapter.interpret} onSubmit={onSubmit}>
				<PrecisionNumberInput fieldId="answer" label="Answer" {...props} />
				<button type="submit">Submit</button>
			</Form>
			<KeyboardPanel />
		</VirtualKeyboardProvider>
	</ThemeProvider>)
	const editor = screen.getByRole('textbox', { name: 'Answer' })
	act(() => editor.focus())
	return { editor, onSubmit }
}

const part = (editor: HTMLElement, name: 'number' | 'power') => editor.querySelector(`[data-part="${name}"]`)?.firstChild
const key = (editor: HTMLElement, key: string) => fireEvent.keyDown(editor, { key })

function select(from: Node, start: number, to: Node, end: number) {
	act(() => {
		document.getSelection()!.setBaseAndExtent(from, start, to, end)
		document.dispatchEvent(new Event('selectionchange'))
	})
}

afterEach(cleanup)

it.each([['5', '753', 2], ['Backspace', '73', 1]])('applies %s across both parts and submits the joined number', async (edit, number, offset) => {
	const { editor, onSubmit } = renderEditor({}, { number: '789', power: '123' })
	select(part(editor, 'power')!, 2, part(editor, 'number')!, 1)
	key(editor, edit)
	expect(part(editor, 'number')?.textContent).toBe(number)
	expect(part(editor, 'power')).toBeUndefined()
	expect(document.getSelection()!.focusOffset).toBe(offset)

	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
		inputValues: { answer: { type: 'PrecisionNumber', value: { number } } },
	})))
})

it('counts the entire separator as one step when extending a selection', () => {
	const { editor } = renderEditor({}, { number: '789', power: '123' })
	const number = part(editor, 'number')!
	const power = part(editor, 'power')!
	const selection = document.getSelection()!
	select(number, 1, number, 1)

	for (let index = 0; index < 3; index++) fireEvent.keyDown(editor, { key: 'ArrowRight', shiftKey: true })
	expect(selection.anchorNode).toBe(number)
	expect(selection.anchorOffset).toBe(1)
	expect(selection.focusNode).toBe(power)
	expect(selection.focusOffset).toBe(0)

	const setData = vi.fn()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', '89 * 10^')

	for (let index = 0; index < 3; index++) fireEvent.keyDown(editor, { key: 'ArrowLeft', shiftKey: true })
	expect(selection.isCollapsed).toBe(true)
	expect(selection.focusNode).toBe(number)
	expect(selection.focusOffset).toBe(1)
})

it('restores the original number when pasting a cut range back at the caret', () => {
	const { editor } = renderEditor({}, { number: '12', power: '34' })
	select(part(editor, 'number')!, 1, part(editor, 'power')!, 1)

	const setData = vi.fn()
	fireEvent.cut(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', '2 * 10^3')
	expect(part(editor, 'number')?.textContent).toBe('14')
	expect(part(editor, 'power')).toBeUndefined()
	expect(document.getSelection()?.focusOffset).toBe(1)

	fireEvent.paste(editor, { clipboardData: { getData: () => setData.mock.lastCall?.[1] } })
	expect(part(editor, 'number')?.textContent).toBe('12')
	expect(part(editor, 'power')?.textContent).toBe('34')
	expect(document.getSelection()?.focusNode).toBe(part(editor, 'power'))
	expect(document.getSelection()?.focusOffset).toBe(1)
})

it('joins digits on Backspace at the separator and restores the power at the caret', () => {
	const { editor } = renderEditor({}, { number: '123', power: '45' })
	const power = part(editor, 'power')!
	select(power, 0, power, 0)
	key(editor, 'Backspace')
	expect(part(editor, 'number')?.textContent).toBe('12345')
	expect(part(editor, 'power')).toBeUndefined()
	expect(document.getSelection()?.focusOffset).toBe(3)

	key(editor, 'e')
	expect(part(editor, 'number')?.textContent).toBe('123')
	expect(part(editor, 'power')?.textContent).toBe('45')
	expect(document.getSelection()?.focusNode).toBe(part(editor, 'power'))
	expect(document.getSelection()?.focusOffset).toBe(0)
})

it('places the caret in editable text on either side of the separator and preserves a drag selection', () => {
	const { editor } = renderEditor({}, { number: '789', power: '123' })
	const number = part(editor, 'number')!
	const power = part(editor, 'power')!
	const separator = editor.querySelector('[data-separator]')!
	vi.spyOn(separator, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 0, 40, 20))
	const selection = document.getSelection()!

	select(separator.firstChild!, 1, separator.firstChild!, 1)
	fireEvent.click(separator, { clientX: 25 })
	expect(selection.focusNode).toBe(number)
	expect(selection.focusOffset).toBe(3)

	fireEvent.click(separator, { clientX: 55 })
	expect(selection.focusNode).toBe(power)
	expect(selection.focusOffset).toBe(0)

	select(number, 1, power, 2)
	fireEvent.click(separator, { clientX: 25 })
	expect(selection.anchorNode).toBe(number)
	expect(selection.anchorOffset).toBe(1)
	expect(selection.focusNode).toBe(power)
	expect(selection.focusOffset).toBe(2)
})

it('copies scientific notation with an asterisk and pastes it back', () => {
	const { editor } = renderEditor({}, { number: '2.0', power: '3' })
	select(part(editor, 'number')!, 0, part(editor, 'power')!, 1)

	const setData = vi.fn()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', '2.0 * 10^3')

	key(editor, 'Backspace')
	fireEvent.paste(editor, { clipboardData: { getData: () => setData.mock.calls[0][1] } })
	expect(part(editor, 'number')?.textContent).toBe('2,0')
	expect(part(editor, 'power')?.textContent).toBe('3')
})

it('restarts the warning flash on each rejected paste without changing the selection or validation', () => {
	const { editor } = renderEditor({}, { number: '789' })
	const editorFrame = editor.closest('.InputFrame-editor')!
	const flash = () => editorFrame.querySelector('.InputFrame-warningFlash')
	const paste = (text: string) => fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	select(part(editor, 'number')!, 1, part(editor, 'number')!, 1)

	paste('5')
	expect(flash()).toBeNull()
	expect(part(editor, 'number')?.textContent).toBe('7589')

	paste('2e3.0')
	const firstFlash = flash()!
	expect(firstFlash.getAttribute('aria-hidden')).toBe('true')
	expect(getComputedStyle(firstFlash).backgroundColor).toMatch(/^rgba\(.+, 0\.\d+\)$/)
	const firstColorAnimation = getComputedStyle(editorFrame.parentElement!).animation
	expect(firstColorAnimation).toContain('InputFrame-warningColor-')
	expect(part(editor, 'number')?.textContent).toBe('7589')
	expect(document.getSelection()!.focusOffset).toBe(2)
	expect(editor.hasAttribute('aria-invalid')).toBe(false)

	paste('2e3.0')
	expect(flash()).toBeTruthy()
	expect(flash()).not.toBe(firstFlash)
	expect(getComputedStyle(editorFrame.parentElement!).animation).not.toBe(firstColorAnimation)

	// jsdom has no AnimationEvent constructor, so React listens for the prefixed event.
	fireEvent(editorFrame.parentElement!, new Event('webkitAnimationEnd', { bubbles: true }))
	expect(flash()).toBeNull()
})

it('shows an empty exponent only while editing it and disables keys based on the caret', () => {
	const { editor } = renderEditor({ positive: true }, { number: '7' })
	key(editor, 'End')
	expect(part(editor, 'power')).toBeUndefined()
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Toggle minus sign' }).disabled).toBe(true)
	const powerKey = screen.getByRole('button', { name: 'Power of ten' })
	expect(powerKey.querySelector('svg tspan')?.textContent).toBe('x')
	fireEvent.click(powerKey)
	expect(part(editor, 'power')).toBeDefined()
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Decimal separator' }).disabled).toBe(true)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Power of ten' }).disabled).toBe(true)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Toggle minus sign' }).disabled).toBe(false)
	key(editor, 'ArrowLeft')
	expect(part(editor, 'power')).toBeUndefined()
	key(editor, 'e')
	key(editor, '-')
	key(editor, '2')
	expect(part(editor, 'power')?.textContent).toBe('−2')
	const exponent = part(editor, 'power')!
	select(exponent, 1, exponent, 1)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Power of ten' }).disabled).toBe(false)
	key(editor, 'e')
	expect(document.getSelection()!.focusNode).toBe(exponent)
	expect(document.getSelection()!.focusOffset).toBe(2)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Power of ten' }).disabled).toBe(true)
	act(() => editor.blur())
	expect(part(editor, 'power')?.textContent).toBe('−2')
})

it('preserves trailing zeroes and rejects exponent entry when disabled', async () => {
	const { editor, onSubmit } = renderEditor({ allowPower: false })
	for (const value of ['2', ',', '0', 'e']) key(editor, value)
	expect(part(editor, 'number')?.textContent).toBe('2,0')
	expect(part(editor, 'power')).toBeUndefined()
	expect(screen.queryByRole('button', { name: 'Power of ten' })).toBeNull()
	const backspace = screen.getByRole('button', { name: 'Backspace' })
	expect(backspace.style.gridColumn).toBe('7 / span 2')
	expect(getComputedStyle(backspace.parentElement!).gridAutoRows).toBe('44px')
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
		inputValues: { answer: { type: 'PrecisionNumber', value: { number: '2.0' } } },
		domainValues: { answer: expect.objectContaining({ number: 2, significantDigits: 2 }) },
	})))
})

it('uses seven columns with the decimal separator above the left arrow when minus and power are hidden', () => {
	renderEditor({ positive: true, allowPower: false })
	const backspace = screen.getByRole('button', { name: 'Backspace' })
	const keypad = backspace.parentElement!
	expect(getComputedStyle(keypad).gridTemplateColumns).toBe('repeat(7, 44px)')
	expect(Array.from(keypad.children, button => button.getAttribute('aria-label'))).toEqual([
		'1', '2', '3', '4', '5', 'Decimal separator', 'Backspace',
		'6', '7', '8', '9', '0', 'Move caret left', 'Move caret right',
	])
	expect(backspace.style.gridColumn).toBe('')
})
