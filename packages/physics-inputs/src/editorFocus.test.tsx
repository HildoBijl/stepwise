// @vitest-environment jsdom

import { createTheme, ThemeProvider } from '@mui/material'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { Form } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'

import { PrecisionNumberInput, QuantityInput, UnitInput } from './index.ts'

const theme = createTheme()

afterEach(cleanup)

it('allows pointer focus and structured copying in display-only fields outside the tab order', () => {
	const value = { number: '1.2', power: '3' }
	const unit = { numerator: [{ text: 'm' }], denominator: [{ text: 's', power: '2' }] }
	render(<VirtualKeyboardProvider>
		<Form displayOnly interpretInputValue={() => undefined} onSubmit={() => {}} initialInputValues={{
			number: { type: 'PrecisionNumber', value },
			unit: { type: 'Unit', value: unit },
			quantity: { type: 'Quantity', value: { value, unit } },
		}}>
			<PrecisionNumberInput fieldId="number" label="Precision number" />
			<UnitInput fieldId="unit" label="Unit" />
			<QuantityInput fieldId="quantity" label="Quantity" />
			<p>Outside the fields</p>
		</Form>
	</VirtualKeyboardProvider>)

	const start = '[data-part="number"]'
	const power = '[data-part="power"]'
	const unitStart = '[data-unit-offset="0"]'
	const unitEnd = '[data-unit-fraction] sup [data-unit-offset]'
	const selection = document.getSelection()!
	const setData = vi.fn()
	for (const [name, first, last, expected] of [
		['Precision number', start, power, '1.2 * 10^3'],
		['Unit', unitStart, unitEnd, 'm / s^2'],
		['Quantity', start, unitEnd, '1.2 * 10^3 m / s^2'],
	]) {
		const editor = screen.getByRole('textbox', { name })
		expect(editor.tabIndex).toBe(-1)
		expect(editor.getAttribute('contenteditable')).toBe('false')
		expect(editor.getAttribute('aria-readonly')).toBe('true')
		act(() => editor.focus())
		expect(document.activeElement).toBe(editor)

		const from = editor.querySelector(first)!.firstChild!
		const to = editor.querySelector(last)!.firstChild!
		selection.setBaseAndExtent(from, 0, to, to.textContent!.length)
		setData.mockClear()
		expect(fireEvent.copy(editor, { clipboardData: { setData } })).toBe(false)
		expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', expected)

		fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
		fireEvent.keyDown(editor, { key: 'Backspace' })
		fireEvent.paste(editor, { clipboardData: { getData: () => '1' } })
		setData.mockClear()
		fireEvent.copy(document.body, { clipboardData: { setData } })
		expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', expected)
	}

	const outside = screen.getByText('Outside the fields').firstChild!
	selection.extend(outside, outside.textContent!.length)
	setData.mockClear()
	expect(fireEvent.copy(document.body, { clipboardData: { setData } })).toBe(true)
	expect(setData).not.toHaveBeenCalled()
})

it.each([
	['Precision number', '12', 'e', '[data-part="power"]'],
	['Unit', 'm', '/', '[data-unit-fraction]'],
	['Quantity', '12', 'e', '[data-part="power"]'],
	['Quantity', '12 m', '/', '[data-unit-fraction]'],
])('closes an empty part of %s when focus leaves the editor and dock', (name, text, key, selector) => {
	render(<VirtualKeyboardProvider>
		<Form onSubmit={() => {}} interpretInputValue={() => undefined}>
			<PrecisionNumberInput fieldId="number" label="Precision number" />
			<UnitInput fieldId="unit" label="Unit" />
			<QuantityInput fieldId="quantity" label="Quantity" />
			<button type="button">Outside</button>
		</Form>
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>, { wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider> })
	const editor = screen.getByRole('textbox', { name })
	const outside = screen.getByRole('button', { name: 'Outside' })
	act(() => editor.focus())
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	fireEvent.keyDown(editor, { key })
	expect(editor.querySelector(selector)).toBeTruthy()

	act(() => screen.getByRole('button', { name: 'Keyboard' }).focus())
	expect(editor.querySelector(selector)).toBeTruthy()
	act(() => outside.focus())
	expect(document.activeElement).toBe(outside)
	expect(editor.querySelector(selector)).toBeNull()

	act(() => editor.focus())
	expect(editor.querySelector(selector)).toBeNull()
})
