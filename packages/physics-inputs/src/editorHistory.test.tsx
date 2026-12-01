// @vitest-environment jsdom

import { createTheme, ThemeProvider } from '@mui/material'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { Form, useFormStore } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'
import { type PrecisionNumberInputValue, type QuantityInputValue, type UnitInputValue, precisionNumberInputValueAdapter, quantityInputValueAdapter, unitInputValueAdapter } from '@step-wise/physics-value-types'

import { PrecisionNumberInput, QuantityInput, UnitInput } from './index.ts'

type InputValues = { number: PrecisionNumberInputValue, unit: UnitInputValue, quantity: QuantityInputValue }
const theme = createTheme()

function InsertSolution() {
	const store = useFormStore<InputValues>()
	return <button type="button" onClick={() => store.setFieldInputValue('number', { type: 'PrecisionNumber', value: { number: '42' } })}>Insert solution</button>
}

function renderFields() {
	render(<ThemeProvider theme={theme}>
		<VirtualKeyboardProvider defaultOpen>
			<Form<InputValues> onSubmit={() => {}} interpretInputValue={input => {
				if (input.type === 'PrecisionNumber') return precisionNumberInputValueAdapter.interpret(input)
				if (input.type === 'Unit') return unitInputValueAdapter.interpret(input)
				return quantityInputValueAdapter.interpret(input)
			}}>
				<PrecisionNumberInput fieldId="number" label="Precision number" />
				<UnitInput fieldId="unit" label="Unit" />
				<QuantityInput fieldId="quantity" label="Quantity" />
				<InsertSolution />
			</Form>
			<VirtualKeyboardDock />
		</VirtualKeyboardProvider>
	</ThemeProvider>)
}

function focusField(name: string) {
	const editor = screen.getByRole('textbox', { name })
	act(() => editor.focus())
	return editor
}

const text = (node: Element) => node.textContent!.replaceAll('\u200b', '')
const undo = (editor: HTMLElement) => fireEvent.keyDown(editor, { key: 'z', ctrlKey: true })
const redo = (editor: HTMLElement) => fireEvent.keyDown(editor, { key: 'z', ctrlKey: true, shiftKey: true })

afterEach(cleanup)

it.each([
	{ field: 'Precision number', initial: '123', more: '45', checkpoints: ['123', '12', '1245'] },
	{ field: 'Unit', initial: 'sgm', more: 'kp', checkpoints: ['sgm', 'sg', 'sgkp'] },
	{ field: 'Quantity', initial: '123', more: '45', checkpoints: ['123', '12', '1245'] },
])('groups typing and deletion in $field', ({ field, initial, more, checkpoints: [typed, deleted, final] }) => {
	renderFields()
	const editor = focusField(field)
	for (const key of initial) fireEvent.keyDown(editor, { key })
	fireEvent.keyDown(editor, { key: 'Backspace' })
	for (const key of more) fireEvent.keyDown(editor, { key })
	expect(text(editor)).toBe(final)

	for (const checkpoint of [deleted, typed, '']) {
		undo(editor)
		expect(text(editor)).toBe(checkpoint)
	}
	for (const checkpoint of [typed, deleted, final]) {
		redo(editor)
		expect(text(editor)).toBe(checkpoint)
	}
})

it.each([
	{ field: 'Unit', prefix: '' },
	{ field: 'Quantity', prefix: '12' },
])('groups unit powers and multiplication as typing in $field', ({ field, prefix }) => {
	renderFields()
	const editor = focusField(field)
	if (prefix) for (const key of `${prefix} `) fireEvent.keyDown(editor, { key })
	const before = text(editor)
	for (const key of 'N^2*m^2') fireEvent.keyDown(editor, { key })
	expect(Array.from(editor.querySelectorAll('sup'), text)).toEqual(['2', '2'])
	const typed = text(editor)

	undo(editor)
	expect(text(editor)).toBe(before)
	redo(editor)
	expect(text(editor)).toBe(typed)
})

it.each(['123Pa', '123 Pa'])('groups the number and unit separately when typing %s', input => {
	renderFields()
	const editor = focusField('Quantity')
	for (const key of input) fireEvent.keyDown(editor, { key })
	expect(text(editor)).toBe('123Pa')

	undo(editor)
	expect(text(editor)).toBe('123')
	undo(editor)
	expect(text(editor)).toBe('')

	redo(editor)
	expect(text(editor)).toBe('123')
	redo(editor)
	expect(text(editor)).toBe('123Pa')
})

it('treats a fraction bar as one edit and restores the caret and factors', () => {
	renderFields()
	const editor = focusField('Unit')
	for (const key of ['m', 's', 'ArrowLeft', '/']) fireEvent.keyDown(editor, { key })
	expect(editor.querySelector('[data-unit-fraction]')).toBeTruthy()
	undo(editor)
	expect(text(editor)).toBe('ms')
	expect(editor.querySelector('[data-unit-fraction]')).toBeNull()
	expect(document.getSelection()?.focusOffset).toBe(1)
	redo(editor)
	expect(editor.querySelector('[data-unit-fraction]')).toBeTruthy()
	expect(document.getSelection()?.focusNode?.textContent).toBe('s')
})

it.each(['Precision number', 'Quantity'])('visits the same exponent checkpoints in both directions in %s', field => {
	renderFields()
	const editor = focusField(field)
	const check = (number: string, exponent?: string) => {
		const numberPart = editor.querySelector('[data-part="number"]')!
		const powerPart = editor.querySelector('[data-part="power"]')
		expect(numberPart.textContent?.replaceAll('\u200b', '')).toBe(number)
		expect(powerPart?.textContent?.replaceAll('\u200b', '')).toBe(exponent)
		expect(document.getSelection()?.focusNode).toBe((powerPart ?? numberPart).firstChild)
		expect(document.getSelection()?.focusOffset).toBe((exponent ?? number).length)
	}

	for (const key of '123e456') fireEvent.keyDown(editor, { key })
	check('123', '456')
	fireEvent.keyDown(editor, { key: 'Home' })
	fireEvent.keyDown(editor, { key: 'e' })
	check('123', '456')

	undo(editor)
	check('123', '')
	undo(editor)
	check('123')
	undo(editor)
	check('')

	redo(editor)
	check('123')
	redo(editor)
	check('123', '')
	redo(editor)
	check('123', '456')
})

it('restores a backward selection on browser undo after a paste', () => {
	renderFields()
	const editor = focusField('Precision number')
	for (const key of '1234') fireEvent.keyDown(editor, { key })
	const number = () => editor.querySelector('[data-part="number"]')!.firstChild!
	act(() => {
		document.getSelection()!.setBaseAndExtent(number(), 3, number(), 1)
		document.dispatchEvent(new Event('selectionchange'))
	})
	fireEvent.paste(editor, { clipboardData: { getData: () => '9' } })
	expect(text(editor)).toBe('194')
	expect(fireEvent(editor, new InputEvent('beforeinput', { inputType: 'historyUndo', bubbles: true, cancelable: true }))).toBe(false)
	expect(text(editor)).toBe('1234')
	expect(document.getSelection()?.anchorNode).toBe(number())
	expect(document.getSelection()?.anchorOffset).toBe(3)
	expect(document.getSelection()?.focusOffset).toBe(1)
})

it('combines physical and virtual typing and resets history after a Form replacement', () => {
	renderFields()
	const editor = focusField('Precision number')
	fireEvent.keyDown(editor, { key: '1' })
	fireEvent.click(screen.getByRole('button', { name: '2' }))
	undo(editor)
	expect(text(editor)).toBe('')
	redo(editor)
	expect(text(editor)).toBe('12')

	fireEvent.click(screen.getByRole('button', { name: 'Insert solution' }))
	undo(editor)
	expect(text(editor)).toBe('42')
})
