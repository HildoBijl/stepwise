// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material'
import { afterEach, expect, it, vi } from 'vitest'

import { Form } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { Quantity } from '@step-wise/physics-core'
import { type QuantityInputValue, quantityInputValueAdapter } from '@step-wise/physics-value-types'

import { QuantityInput } from './QuantityInput.tsx'

function Panel() {
	const { layout, tabs, selectTab, panelProps } = useVirtualKeyboard()
	return <div {...panelProps}>
		{tabs?.map(tab => <button key={tab.id} type="button" aria-label={tab.label} onClick={() => selectTab(tab.id)}>{tab.icon}</button>)}
		{layout}
	</div>
}

function renderQuantity(value?: QuantityInputValue['value'], requireUnit = true) {
	const onSubmit = vi.fn()
	render(<ThemeProvider theme={createTheme()}>
		<VirtualKeyboardProvider defaultOpen>
			<Form<{ answer: QuantityInputValue }> initialInputValues={value && { answer: { type: 'Quantity', value } }}
				interpretInputValue={quantityInputValueAdapter.interpret} onSubmit={onSubmit}>
				<QuantityInput fieldId="answer" label="Quantity" requireUnit={requireUnit} />
				<button type="submit">Submit</button>
			</Form>
			<Panel />
		</VirtualKeyboardProvider>
	</ThemeProvider>)
	const editor = screen.getByRole('textbox', { name: 'Quantity' })
	act(() => editor.focus())
	return { editor, onSubmit }
}

const number = (editor: HTMLElement) => editor.querySelector('[data-part="number"]')!.firstChild!
const power = (editor: HTMLElement) => editor.querySelector('[data-part="power"]')?.firstChild
const unit = (editor: HTMLElement, offset = 0) => editor.querySelector(`[data-unit-offset="${offset}"]`)!.firstChild!
const unitText = (editor: HTMLElement, offset = 0) => unit(editor, offset).textContent?.replace(/^\u200b/, '')
const paste = (editor: HTMLElement, text: string) => fireEvent.paste(editor, { clipboardData: { getData: () => text } })
const select = (anchor: Node, anchorOffset: number, focus = anchor, focusOffset = anchorOffset) => {
	act(() => {
		document.getSelection()!.setBaseAndExtent(anchor, anchorOffset, focus, focusOffset)
		document.dispatchEvent(new Event('selectionchange'))
	})
}

afterEach(cleanup)

it('starts an empty field in the number region when clicking past its contents', () => {
	const { editor } = renderQuantity()
	select(editor, editor.childNodes.length)
	expect(editor.dataset.placeholder).toBe('Enter a number with a unit')
	expect(screen.queryByRole('button', { name: 'm' })).toBeNull()

	fireEvent.keyDown(editor, { key: '1' })
	fireEvent.click(screen.getByRole('button', { name: '2' }))
	expect(number(editor).textContent).toBe('12')
	expect(editor.dataset.placeholder).toBeUndefined()

	fireEvent.keyDown(editor, { key: ' ' })
	fireEvent.keyDown(editor, { key: 'm' })
	expect(unitText(editor)).toBe('m')

	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.keyDown(editor, { key: 'Delete' })
	expect(editor.dataset.placeholder).toBe('Enter a number with a unit')
})

it('inserts a pasted number and unit together at the caret', () => {
	const { editor } = renderQuantity({ value: { number: '12' }, unit: { numerator: [{ text: 'kg' }] } })
	select(number(editor), 2)
	paste(editor, '3 * 10^45 m')
	expect(number(editor).textContent).toBe('123')
	expect(power(editor)?.textContent).toBe('45')
	expect(unitText(editor)).toBe('mkg')
	expect(document.getSelection()?.focusOffset).toBe(2)
})

it('moves the caret and deletes digits within the number region', () => {
	const { editor } = renderQuantity()
	fireEvent.keyDown(editor, { key: '1' })
	fireEvent.keyDown(editor, { key: '2' })
	fireEvent.keyDown(editor, { key: 'Backspace' })
	expect(number(editor).textContent).toBe('1')

	fireEvent.keyDown(editor, { key: '2' })
	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(document.getSelection()?.focusNode).toBe(number(editor))
	expect(document.getSelection()?.focusOffset).toBe(1)
	fireEvent.keyDown(editor, { key: 'Delete' })
	expect(number(editor).textContent).toBe('1')
})

it('keeps an empty unit out of the editor until the caret moves into it', () => {
	const { editor } = renderQuantity({ value: { number: '12', power: '3' } })
	expect(editor.querySelector('[data-unit-offset]')).toBeNull()
	select(editor, editor.childNodes.length)
	fireEvent.keyDown(editor, { key: 'Delete' })
	expect(editor.querySelector('[data-unit-offset]')).toBeNull()
	expect(power(editor)?.textContent).toBe('3')

	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(document.getSelection()?.focusNode).toBe(unit(editor))
	expect(document.getSelection()?.focusOffset).toBe(1)
	expect(screen.getByRole('button', { name: 'm' })).toBeTruthy()

	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(document.getSelection()?.focusNode).toBe(power(editor))
	expect(document.getSelection()?.focusOffset).toBe(1)
	expect(editor.querySelector('[data-unit-offset]')).toBeNull()
	expect(screen.queryByRole('button', { name: 'm' })).toBeNull()
})

it('round-trips a cut that spans the number, exponent, and unit', async () => {
	const value = { value: { number: '12', power: '34' }, unit: { numerator: [{ text: 'km' }] } }
	const { editor, onSubmit } = renderQuantity(value)
	select(unit(editor), 2, number(editor), 1)
	const setData = vi.fn()
	fireEvent.cut(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledWith('text/plain', '2 * 10^34 k')
	expect(number(editor).textContent).toBe('1')
	expect(power(editor)).toBeUndefined()
	expect(unitText(editor)).toBe('m')

	paste(editor, setData.mock.calls[0][1])
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
		inputValues: { answer: { type: 'Quantity', value } },
		domainValues: { answer: expect.any(Quantity) },
	})))
})

it('pastes a selected power and unit back after the number', () => {
	const { editor } = renderQuantity({ value: { number: '12', power: '34' }, unit: { numerator: [{ text: 'm' }] } })
	select(number(editor), 2, unit(editor), 2)
	const setData = vi.fn()
	fireEvent.cut(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledWith('text/plain', '* 10^34 m')
	paste(editor, setData.mock.calls[0][1])
	expect(number(editor).textContent).toBe('12')
	expect(power(editor)?.textContent).toBe('34')
	expect(unitText(editor)).toBe('m')
})

it.each(['cut and paste', 'plain-text paste'])('inserts a multiplication after a pasted unit exponent with %s', async method => {
	const value = {
		value: { number: '12', power: '3' },
		unit: { numerator: [{ text: 'N' }], denominator: [{ text: 's', power: '2' }, { text: 'm' }] },
	}
	const remaining = { value: { number: '12' }, unit: { numerator: [{ text: 'm' }] } }
	const { editor, onSubmit } = renderQuantity(method === 'cut and paste' ? value : remaining)
	const fragment = '3 N / s^2'
	if (method === 'cut and paste') {
		select(power(editor)!, 0, unit(editor, 4), 2)
		const setData = vi.fn()
		fireEvent.cut(editor, { clipboardData: { setData } })
		expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', fragment)
		expect(unitText(editor)).toBe('m')
		expect(editor.querySelector('[data-unit-fraction]')).toBeNull()
	} else {
		select(number(editor), 2)
		fireEvent.keyDown(editor, { key: 'e' })
	}

	paste(editor, fragment)
	expect(power(editor)?.textContent).toBe('3')
	expect(document.getSelection()?.focusNode).toBe(unit(editor, 4))
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
		inputValues: { answer: { type: 'Quantity', value } },
	})))
})

it('keeps both parts and the caret when the unit portion of a combined paste fails', () => {
	const { editor } = renderQuantity({ value: { number: '12' }, unit: { numerator: [{ text: 'm' }], denominator: [{ text: 's' }] } })
	select(number(editor), 2)
	paste(editor, '3 m/s')
	expect(number(editor).textContent).toBe('12')
	expect(unitText(editor)).toBe('m')
	expect(unitText(editor, 2)).toBe('s')
	expect(document.getSelection()?.focusNode).toBe(number(editor))
	expect(document.getSelection()?.focusOffset).toBe(2)
	expect(editor.closest('.InputFrame-editor')?.querySelector('.InputFrame-warningFlash')).toBeTruthy()
})

it('uses the same numeric caret across all three keyboard tabs', () => {
	const { editor } = renderQuantity({ value: { number: '12' } })
	expect(screen.getByRole('button', { name: 'Number' }).textContent).toBe('12,3')
	select(number(editor), 1)
	for (const [tab, digit] of [['Number', '4'], ['Letters', '5'], ['Units', '6']]) {
		fireEvent.click(screen.getByRole('button', { name: tab }))
		const key = screen.getByRole<HTMLButtonElement>('button', { name: digit })
		expect(key.disabled).toBe(false)
		fireEvent.click(key)
	}
	expect(number(editor).textContent).toBe('14562')
	expect(editor.querySelector('[data-unit-offset]')).toBeNull()
})

it('edits a unit exponent with digits from the number tab', () => {
	const { editor } = renderQuantity({ value: { number: '12' }, unit: { numerator: [{ text: 'm' }] } })
	select(unit(editor), 2)
	fireEvent.click(screen.getByRole('button', { name: 'Number' }))
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Power of ten' }).disabled).toBe(true)
	fireEvent.click(screen.getByRole('button', { name: '2' }))
	expect(unitText(editor, 2)).toBe('2')
	expect(number(editor).textContent).toBe('12')
})

it('moves into the unit region when entering a unit symbol', () => {
	const { editor } = renderQuantity({ value: { number: '12' } })
	select(number(editor), 2)
	fireEvent.click(screen.getByRole('button', { name: 'Units' }))
	fireEvent.click(screen.getByRole('button', { name: 'm' }))
	expect(unitText(editor)).toBe('m')
	fireEvent.keyDown(editor, { key: 'ArrowLeft', shiftKey: true })
	fireEvent.keyDown(editor, { key: 'ArrowLeft', shiftKey: true })
	expect(document.getSelection()?.focusNode).toBe(number(editor))
	const setData = vi.fn()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', 'm')
})

it('can enter a multi-character unit symbol from the numeric caret', () => {
	const { editor } = renderQuantity({ value: { number: '12' } })
	select(number(editor), 1)
	fireEvent.click(screen.getByRole('button', { name: 'Units' }))
	fireEvent.click(screen.getByRole('button', { name: 'Pa' }))
	expect(unitText(editor)).toBe('Pa')
	expect(number(editor).textContent).toBe('12')
})

it('places the caret inside the unit text at the number–unit boundary', () => {
	const { editor } = renderQuantity({ value: { number: '12' }, unit: { numerator: [{ text: 'N' }] } })
	select(number(editor), 2)
	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(document.getSelection()?.focusNode).toBe(unit(editor))
	expect(document.getSelection()?.focusOffset).toBe(1)

	fireEvent.keyDown(editor, { key: 'k' })
	expect(number(editor).textContent).toBe('12')
	expect(unitText(editor)).toBe('k')
	expect(unitText(editor, 1)).toBe('N')
})

it('clears the empty unit denominator when the caret returns to the number', () => {
	const { editor } = renderQuantity({ value: { number: '12' }, unit: { numerator: [{ text: 'm' }] } })
	select(unit(editor), 2)
	fireEvent.keyDown(editor, { key: '/' })
	expect(editor.querySelector('[data-unit-fraction]')).toBeTruthy()

	select(number(editor), 2)
	expect(editor.querySelector('[data-unit-fraction]')).toBeNull()
	expect(unitText(editor)).toBe('m')
	expect(document.getSelection()?.focusNode).toBe(number(editor))
})

it('requires a unit by default', async () => {
	const { onSubmit } = renderQuantity({ value: { number: '12' } })
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await screen.findByText('Enter a unit.')
	expect(onSubmit).not.toHaveBeenCalled()
})

it.each([
	{ value: {}, factors: [{ text: 'm' }, { text: '' }], message: 'Enter a number.' },
	{ value: { number: '-' }, factors: [{ text: 'qq' }], message: 'Enter a valid number.' },
	{ value: { number: '12x' }, factors: [{ text: 'm' }], message: 'Enter a valid number.' },
	{ value: { number: '12', power: '500' }, factors: [{ text: 'm' }], message: 'Enter a number within the supported range.' },
	{ value: { number: '12' }, factors: [{ text: 'qq' }], message: 'Enter a valid unit.' },
	{ value: { number: '12' }, factors: [{ text: 'm' }, { text: '' }], message: 'Fill in the missing unit factor.' },
	{ value: { number: '12' }, factors: [{ text: 'm', power: '0' }], message: 'Enter a positive whole number as the unit exponent.' },
])('shows "$message" for an invalid quantity', async ({ value, factors, message }) => {
	const { editor, onSubmit } = renderQuantity({ value, unit: { numerator: factors } })
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	const feedback = await screen.findByText(message)
	expect(document.getElementById(editor.getAttribute('aria-describedby') ?? '')).toBe(feedback)
	expect(onSubmit).not.toHaveBeenCalled()
})

it('can submit a dimensionless quantity when the unit is optional', async () => {
	const { onSubmit } = renderQuantity({ value: { number: '12' } }, false)
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
		inputValues: { answer: { type: 'Quantity', value: { value: { number: '12' } } } },
	})))
})
