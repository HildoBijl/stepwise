// @vitest-environment jsdom

import { createTheme, ThemeProvider } from '@mui/material'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { Form } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'

import { PrecisionNumberInput, QuantityInput, UnitInput } from './index.ts'

const theme = createTheme()

afterEach(cleanup)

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
