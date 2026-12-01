import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
// import { waitFor, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createTheme, ThemeProvider } from '@mui/material'

import { I18nProvider } from '@step-wise/i18n'

import { loadCatalog } from '../../i18n/loadCatalog.ts'

import { PageVirtualKeyboard } from '../layout/VirtualKeyboard/PageVirtualKeyboard.tsx'

import { FormTest } from './FormTest.tsx'

afterEach(() => {
	cleanup()
	window.localStorage.removeItem('keyboardStatus')
	vi.restoreAllMocks()
})

function renderForm(locale?: string) {
	const form = <ThemeProvider theme={theme}>
		<PageVirtualKeyboard>
			<FormTest />
			<div>End of page</div>
		</PageVirtualKeyboard>
	</ThemeProvider>
	return render(locale ? <I18nProvider locale={locale} sourceLocale="en" loadCatalog={loadCatalog}>{form}</I18nProvider> : form)
}

const theme = createTheme()
const feedbackText = (input: HTMLElement) => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent
const gradingWaitOptions = { timeout: 2500 }

function enterFirstFactor() {
	fireEvent.change(screen.getByRole('textbox', { name: 'First number' }), { target: { value: '2' } })
}

function enterPrecision(text: string) {
	const editor = screen.getByRole('textbox', { name: 'Precision number' })
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	return editor
}

const getUnitEditor = () => screen.getByRole('textbox', { name: 'Fill in a unit here' })

function enterQuantity(text: string) {
	const editor = screen.getByRole('textbox', { name: 'Enter a quantity equal to 10 m' })
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	return editor
}

function enterUnit(text: string) {
	const editor = getUnitEditor()
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	return editor
}

it('previews a pasted unit and exposes both keyboard tabs', () => {
	renderForm()
	expect(screen.getByText('toString() = 1')).toBeTruthy()
	const editor = enterUnit('kg · m / s²')
	expect(screen.getByText('toString() = kg * m / s^2')).toBeTruthy()
	expect(screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent!.startsWith('toTex() = \\frac{'))).toBeTruthy()

	act(() => editor.focus())
	expect(screen.getByRole('button', { name: 'Units' })).toBeTruthy()
	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))
	expect(screen.getByRole('button', { name: 'q' })).toBeTruthy()
})

it('displays unit aliases as symbols and keeps the caret at the end of a paste', () => {
	renderForm()
	const editor = getUnitEditor()
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'm' })
	fireEvent.keyDown(editor, { key: 'u' })
	expect(editor.textContent).toBe('μ')

	enterUnit('mum * kg')
	expect(editor.textContent).toBe('μm · kg')
	expect(document.getSelection()?.focusNode?.textContent).toBe('g')
	expect(document.getSelection()?.focusOffset).toBe(1)
})

it('pastes a fraction at the caret and keeps the existing factors after it', () => {
	renderForm()
	const editor = enterUnit('k*g')
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'Home' })
	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	fireEvent.paste(editor, { clipboardData: { getData: () => 'm / s' } })

	expect(screen.getByText('toString() = km / s * g')).toBeTruthy()
	const selection = document.getSelection()
	expect(selection?.focusNode?.textContent).toBe('s')
	expect(selection?.focusOffset).toBe(1)
})

it('cuts a selection spanning more than one unit factor', () => {
	renderForm()
	const editor = enterUnit('km*s')
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'End' })
	for (let index = 0; index < 3; index++) fireEvent.keyDown(editor, { key: 'ArrowLeft', shiftKey: true })

	const setData = vi.fn()
	fireEvent.cut(editor, { clipboardData: { setData } })

	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', 'm * s')
	expect(editor.textContent).toBe('k')
	expect(document.getSelection()?.focusOffset).toBe(1)
})

it('uses Shift for one virtual letter and keeps it armed through a navigation key', () => {
	renderForm()
	const editor = getUnitEditor()
	act(() => editor.focus())
	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))

	const shift = screen.getByRole('button', { name: 'Shift' })
	fireEvent.click(shift)
	fireEvent.click(screen.getByRole('button', { name: 'Move to denominator' }))
	expect(shift.getAttribute('aria-pressed')).toBe('true')
	fireEvent.click(screen.getByRole('button', { name: 'A' }))

	expect(editor.textContent).toContain('A')
	expect(shift.getAttribute('aria-pressed')).toBe('false')
	expect(screen.getByRole('button', { name: 'a' })).toBeTruthy()
})

it('enters powers and unit symbols from the Letters keyboard', () => {
	renderForm()
	const editor = getUnitEditor()
	act(() => editor.focus())
	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))
	const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

	press('°')
	expect(editor.textContent).toBe('°')
	press('Backspace')
	press('%')
	expect(editor.textContent).toBe('%')
	press('Backspace')
	press('s')
	press('2')
	expect(screen.getByText('toString() = s^2')).toBeTruthy()
	press('Toggle minus sign')
	expect(screen.getByText('toString() = 1 / s^2')).toBeTruthy()
})

it('places the caret inside the superscript when starting or revisiting an exponent', () => {
	renderForm()
	const editor = getUnitEditor()
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	const powerText = () => editor.querySelector('sup span')?.firstChild
	const selection = document.getSelection()!
	key('m')
	key('^')
	expect(powerText()).toBeDefined()
	expect(selection.focusNode).toBe(powerText())
	expect(selection.focusOffset).toBe(1)

	key('2')
	key('ArrowLeft')
	expect(powerText()?.textContent).toBe('\u200b2')
	expect(selection.focusNode).toBe(powerText())
	expect(selection.focusOffset).toBe(1)
})

it('keeps the implicit numerator visible and copies it only when selected', () => {
	renderForm()
	const editor = getUnitEditor()
	act(() => editor.focus())
	enterUnit('1/s')
	const numerator = () => editor.querySelector('[data-unit-decoration]')
	const setData = vi.fn()
	const extendLeft = () => fireEvent.keyDown(editor, { key: 'ArrowLeft', shiftKey: true })
	const copy = () => fireEvent.copy(editor, { clipboardData: { setData } })

	extendLeft()
	extendLeft()
	expect(numerator()?.textContent).toBe('1')
	expect(document.getSelection()?.focusNode).not.toBe(numerator()?.firstChild)
	copy()
	expect(setData).toHaveBeenLastCalledWith('text/plain', '/ s')

	extendLeft()
	expect(document.getSelection()?.focusNode).toBe(numerator()?.firstChild)
	copy()
	expect(setData).toHaveBeenLastCalledWith('text/plain', '1 / s')

	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(document.getSelection()?.focusNode?.parentElement?.getAttribute('data-unit-offset')).toBe('0')
})

it('copies and restores an exponent with a missing unit symbol', () => {
	renderForm()
	const editor = enterUnit('m * g^2')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	const missingBase = () => editor.querySelector('[data-unit-missing-base]')
	key('End')
	key('ArrowLeft')
	key('ArrowLeft')
	key('Backspace')
	expect(getComputedStyle(missingBase()!).opacity).toBe('0')

	key('End')
	expect(missingBase()?.getAttribute('aria-hidden')).toBe('true')
	expect(getComputedStyle(missingBase()!).opacity).toBe('0.35')
	expect(missingBase()?.textContent).toBe('')
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	const setData = vi.fn<(type: string, text: string) => void>()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', 'm * ^2')

	key('Backspace')
	fireEvent.paste(editor, { clipboardData: { getData: () => setData.mock.lastCall?.[1] ?? '' } })
	expect(missingBase()).toBeTruthy()
	expect(editor.querySelector('sup span')?.textContent).toBe('\u200b2')
})

it('keeps empty factors visible between repeated multiplication keys', () => {
	renderForm()
	const editor = enterUnit('m')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	key('End')
	key('*')
	key('*')
	key('*')
	const markers = [...editor.querySelectorAll('[data-unit-missing-base]')]
	const opacities = () => markers.map(marker => getComputedStyle(marker).opacity)
	expect(opacities()).toEqual(['0.35', '0.35', '0'])
	key('ArrowLeft')
	expect(opacities()).toEqual(['0.35', '0', '0.35'])
})

it('enables digits in an empty unit factor after moving into its exponent', () => {
	window.localStorage.setItem('keyboardStatus', 'true')
	renderForm()
	const editor = enterUnit('m')
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'End' })
	const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
	const power = () => editor.querySelector('sup span')?.firstChild

	press('Multiply units')
	const digit = screen.getByRole<HTMLButtonElement>('button', { name: '2' })
	expect(digit.disabled).toBe(true)
	fireEvent.keyDown(editor, { key: '2' })
	expect(power()).toBeUndefined()
	press('Unit exponent')
	expect(power()).toBeDefined()
	expect(document.getSelection()?.focusNode).toBe(power())
	press('2')
	expect(power()?.textContent).toBe('\u200b2')
	press('Move caret left')
	press('Move caret left')
	expect(screen.getByRole<HTMLButtonElement>('button', { name: '1' }).disabled).toBe(true)
	press('Unit exponent')
	press('1')
	expect(power()?.textContent).toBe('\u200b12')
})

it('skips removed and abandoned exponents when navigating through an empty unit factor', () => {
	renderForm()
	const editor = enterUnit('m ** s')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	key('End')
	key('ArrowLeft')
	key('ArrowLeft')
	key('2')
	key('Backspace')
	expect(editor.querySelector('sup')).toBeNull()

	key('^')
	expect(editor.querySelector('sup')).toBeTruthy()
	key('ArrowLeft')
	key('ArrowRight')
	expect(editor.querySelector('sup')).toBeNull()
	expect(document.getSelection()?.focusNode?.textContent).toBe('s')
	expect(document.getSelection()?.focusOffset).toBe(0)
})

it('can remove a power and merge the factors with Backspace', () => {
	renderForm()
	const editor = enterUnit('m^2 * s')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	key('End')
	key('ArrowLeft')
	key('Backspace')
	expect(screen.getByText('toString() = m^2 * s')).toBeTruthy()

	key('Backspace')
	expect(editor.querySelector('sup')).toBeNull()
	key('ArrowRight')
	expect(editor.querySelector('sup')).toBeNull()
	key('Backspace')
	expect(screen.getByText('toString() = ms')).toBeTruthy()
})

it('joins unit symbols when deleting a fraction bar even if the result is unknown', () => {
	renderForm()
	const editor = enterUnit('kg * m * s')
	act(() => editor.focus())
	const key = (key: string, shiftKey = false) => fireEvent.keyDown(editor, { key, shiftKey })
	key('Home')
	key('ArrowRight')
	key('ArrowRight')
	key('/')
	expect(screen.getByText('toString() = kg / m * s')).toBeTruthy()

	key('Backspace')
	expect(editor.textContent).toBe('kgm · s')
	expect(screen.getByText('No unit available.')).toBeTruthy()
	key('/')
	key('ArrowLeft', true)
	key('Delete')
	expect(editor.textContent).toBe('kgm · s')
})

it('loads the dock, shared keys, and field tab labels from the package catalogs', async () => {
	renderForm('nl')
	act(() => getUnitEditor().focus())

	const toggle = await screen.findByRole('button', { name: 'Toetsenbord' })
	if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle)
	await screen.findByRole('button', { name: 'Eenheden' })
	await screen.findByRole('button', { name: 'Cursor naar links verplaatsen' })
})

it('shows a unit validation message on submission for an unrecognized symbol', async () => {
	renderForm()
	enterFirstFactor()
	enterPrecision('2.0')
	const editor = getUnitEditor()
	fireEvent.keyDown(editor, { key: 'q' })
	expect(feedbackText(editor)).toBeUndefined()
	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))
	await screen.findByText('Enter a valid unit.')
	expect(editor.getAttribute('aria-invalid')).toBe('true')
})

it.each(['*m', 'm**s', 'm*', 'm/s*', 'm/'])('blocks submission for a missing unit factor in %j', async unit => {
	renderForm()
	enterFirstFactor()
	enterPrecision('2.0')
	const editor = enterUnit(unit)
	expect(screen.getByText('No unit available.')).toBeTruthy()

	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))

	await screen.findByText('Fill in the missing unit factor.')
	expect(editor.getAttribute('aria-invalid')).toBe('true')
	expect(feedbackText(editor)).toBe('Fill in the missing unit factor.')
})

it.each([
	['', 'The unit is missing both a numerator and a denominator.'],
	['m', 'The unit is missing a denominator.'],
	['/s', 'The unit is missing a numerator.'],
	['m/s', 'The unit has a numerator and a denominator.'],
])('grades unit %j after validation', async (unit, message) => {
	renderForm()
	enterFirstFactor()
	enterPrecision('2.0')
	enterQuantity('10 m')
	const editor = unit ? enterUnit(unit) : getUnitEditor()

	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))

	await screen.findByText(message, undefined, gradingWaitOptions)
	expect(feedbackText(editor)).toBe(message)
	expect(editor.hasAttribute('aria-invalid')).toBe(false)
})

it('previews the precision number in plain text and TeX as it is edited', () => {
	renderForm()
	expect(screen.getByText('No precision number available.')).toBeTruthy()

	enterPrecision('2.0e3')
	expect(screen.getByText('toString() = 2.0 * 10^3')).toBeTruthy()
	expect(screen.getByText('toTex() = 2{,}0 \\cdot 10^{3}')).toBeTruthy()

	enterPrecision('0.00000010')
	expect(screen.getByText('toString() = 0.00000010')).toBeTruthy()
	expect(screen.getByText('toTex() = 0{,}00000010')).toBeTruthy()
})

/*
it('previews the selected operation live once both numbers are present', () => {
	renderForm()
	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	expect(screen.queryByRole('status')).toBeNull()

	fireEvent.change(first, { target: { value: '2' } })
	fireEvent.change(second, { target: { value: '3' } })
	expect(screen.queryByRole('status')).toBeNull()
	fireEvent.click(screen.getByRole('radio', { name: 'Multiplication' }))
	expect(screen.getByRole('status').textContent).toBe('The multiplication of 2 and 3 is 6.')
	fireEvent.click(screen.getByRole('radio', { name: 'Multiplication' }))
	expect(screen.queryByRole('status')).toBeNull()
	fireEvent.click(screen.getByRole('radio', { name: 'Addition' }))
	expect(screen.getByRole('status').textContent).toBe('The addition of 2 and 3 is 5.')
	fireEvent.click(screen.getByRole('radio', { name: 'Subtraction' }))
	expect(screen.getByRole('status').textContent).toBe('The subtraction of 2 and 3 is -1.')
	fireEvent.change(second, { target: { value: '2' } })
	fireEvent.click(screen.getByRole('radio', { name: 'Division' }))
	expect(screen.getByRole('status').textContent).toBe('The division of 2 and 2 is 1.')
	fireEvent.change(second, { target: { value: '0' } })
	expect(screen.getByRole('status').textContent).toBe('Cannot divide 2 by zero.')
	fireEvent.change(first, { target: { value: '' } })
	expect(screen.queryByRole('status')).toBeNull()
})

it('shows a validation message for an empty operation after submitting the empty form', async () => {
	renderForm()
	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))
	await screen.findByText('Select an option.')
	const operation = screen.getByRole('radiogroup', { name: 'Operation', description: 'Select an option.' })
	expect(operation.getAttribute('aria-invalid')).toBe('true')

	fireEvent.click(screen.getByRole('radio', { name: 'Multiplication' }))
	expect(screen.queryByText('Select an option.')).toBeNull()
})

it('marks a submitted operation and reveals Multiplication without a message when it was not selected', async () => {
	renderForm()
	enterPrecision('2.0')
	fireEvent.change(screen.getByRole('textbox', { name: 'First number' }), { target: { value: '2' } })
	fireEvent.change(screen.getByRole('textbox', { name: 'Second number' }), { target: { value: '3' } })
	const addition = screen.getByRole<HTMLInputElement>('radio', { name: 'Addition' })
	const multiplication = screen.getByRole<HTMLInputElement>('radio', { name: 'Multiplication' })
	const submit = screen.getByRole('button', { name: 'Check answers' })
	const additionOption = within(addition.closest('li')!)
	const multiplicationOption = within(multiplication.closest('li')!)

	fireEvent.click(addition)
	expect(additionOption.queryByRole('img', { name: 'Incorrect option' })).toBeNull()
	fireEvent.click(submit)
	await additionOption.findByText('No, addition is not the right option.', undefined, gradingWaitOptions)
	expect(additionOption.getByRole('img', { name: 'Incorrect option' })).toBeTruthy()
	expect(multiplicationOption.getByRole('img', { name: 'Correct option' })).toBeTruthy()
	expect(multiplication.checked).toBe(false)
	expect(feedbackText(multiplication)).toBeUndefined()

	fireEvent.click(multiplication)
	expect(additionOption.queryByRole('img', { name: 'Incorrect option' })).toBeNull()
	fireEvent.click(submit)
	await multiplicationOption.findByText('Yes, this is the right option.', undefined, gradingWaitOptions)
	expect(multiplicationOption.getByRole('img', { name: 'Correct option' })).toBeTruthy()
})

it('marks only the invalid factor and grades after both factors are valid', async () => {
	renderForm()
	enterPrecision('2.0')

	const first = screen.getByRole('textbox', { name: 'First number' })
	const second = screen.getByRole('textbox', { name: 'Second number' })
	const submit = screen.getByRole('button', { name: 'Check answers' })

	fireEvent.click(screen.getByRole('radio', { name: 'Multiplication' }))
	fireEvent.change(first, { target: { value: '3' } })
	fireEvent.click(submit)
	await screen.findByText('Enter a valid integer.')
	expect(first.hasAttribute('aria-invalid')).toBe(false)
	expect(second.getAttribute('aria-invalid')).toBe('true')
	expect(feedbackText(first)).toBeUndefined()

	fireEvent.change(second, { target: { value: '7' } })
	fireEvent.click(submit)
	await waitFor(() => expect(feedbackText(second)).toContain('must be divisible by'), gradingWaitOptions)
})

it('locks the form while grading and matches feedback against submitted values and their dependencies', async () => {
	renderForm()
	const precision = enterPrecision('2.0')

	const first = screen.getByRole<HTMLInputElement>('textbox', { name: 'First number' })
	const second = screen.getByRole<HTMLInputElement>('textbox', { name: 'Second number' })
	fireEvent.change(first, { target: { value: '3' } })
	fireEvent.change(second, { target: { value: '3' } })
	const multiplication = screen.getByRole<HTMLInputElement>('radio', { name: 'Multiplication' })
	fireEvent.click(multiplication)
	expect(feedbackText(first)).toBeUndefined()

	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Submitting…' }).disabled).toBe(true)
	expect(first.readOnly).toBe(true)
	expect(second.readOnly).toBe(true)
	expect(multiplication.disabled).toBe(true)
	expect(precision.getAttribute('aria-readonly')).toBe('true')
	await waitFor(() => expect(feedbackText(first)).toContain('must be even.'), gradingWaitOptions)
	expect(first.readOnly).toBe(false)
	expect(second.readOnly).toBe(false)
	expect(multiplication.disabled).toBe(false)
	expect(precision.hasAttribute('aria-readonly')).toBe(false)
	expect(feedbackText(precision)).toContain('Exactly two significant digits.')
	expect(feedbackText(second)).toContain('is divisible by')

	fireEvent.change(first, { target: { value: '4' } })
	expect(feedbackText(first)).toBeUndefined()
	expect(feedbackText(second)).toContain('is divisible by')
	fireEvent.change(first, { target: { value: '3' } })
	expect(feedbackText(first)).toContain('must be even.')

	fireEvent.click(screen.getByRole('radio', { name: 'Addition' }))
	expect(feedbackText(first)).toContain('must be even.')
	expect(feedbackText(second)).toBeUndefined()
	fireEvent.click(multiplication)
	expect(feedbackText(second)).toContain('is divisible by')
})
*/

it('validates the precision number on submit and grades its significant digits separately', async () => {
	renderForm()
	enterFirstFactor()
	enterUnit('m')
	enterQuantity('10 m')
	const precision = enterPrecision('1.0')
	expect(feedbackText(precision)).toBeUndefined()

	const submit = screen.getByRole('button', { name: 'Check answers' })
	fireEvent.click(submit)
	await screen.findByText('Enter a number greater than 1.0.')
	expect(precision.getAttribute('aria-invalid')).toBe('true')

	enterPrecision('2.00')
	fireEvent.click(submit)
	await screen.findByText('Use exactly two significant digits.', undefined, gradingWaitOptions)
	expect(precision.hasAttribute('aria-invalid')).toBe(false)
})

it('previews the interpreted quantity as plain text and TeX', () => {
	renderForm()
	expect(screen.getByText('No quantity available.')).toBeTruthy()
	const editor = enterQuantity('10 m')
	expect(screen.getByText('toString() = 10 m')).toBeTruthy()
	expect(screen.getByText('toTex() = 10\\ {\\color{#044488} {\\rm m}}')).toBeTruthy()
	act(() => editor.focus())
	expect(screen.getByRole('button', { name: 'Number' }).textContent).toBe('12,3')
})

it.each([
	['Precision number', '12', 'e', '[data-part="power"]'],
	['Fill in a unit here', 'm', '/', '[data-unit-fraction]'],
	['Enter a quantity equal to 10 m', '12', 'e', '[data-part="power"]'],
	['Enter a quantity equal to 10 m', '12 m', '/', '[data-unit-fraction]'],
])('closes an empty part of %s when focus leaves the editor and dock', (name, text, key, selector) => {
	renderForm()
	const editor = screen.getByRole('textbox', { name })
	const submit = screen.getByRole('button', { name: 'Check answers' })
	act(() => editor.focus())
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
	fireEvent.keyDown(editor, { key })
	expect(editor.querySelector(selector)).toBeTruthy()

	act(() => screen.getByRole('button', { name: 'Keyboard' }).focus())
	expect(editor.querySelector(selector)).toBeTruthy()
	act(() => submit.focus())
	expect(document.activeElement).toBe(submit)
	expect(editor.querySelector(selector)).toBeNull()

	act(() => editor.focus())
	expect(editor.querySelector(selector)).toBeNull()
})

it.each([
	['10,4 m', 'This quantity is within 0.5 m of 10 m.'],
	['9,6 m', 'This quantity is within 0.5 m of 10 m.'],
	['1040 cm', 'This quantity is within 0.5 m of 10 m.'],
	['10,6 m', 'Enter a length between 9.5 m and 10.5 m.'],
	['10 s', 'Use a unit of length.'],
])('grades %s against 10 m after successful validation', async (quantity, message) => {
	renderForm()
	enterFirstFactor()
	enterPrecision('2.0')
	const editor = enterQuantity(quantity)
	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))
	await screen.findByText(message, undefined, gradingWaitOptions)
	expect(feedbackText(editor)).toBe(message)
	expect(editor.hasAttribute('aria-invalid')).toBe(false)
})

/*
it('validates the prime field live and fades the warning during a new check', async () => {
	renderForm()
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

it('toggles the dock, reserves space after the page contents, and sends keys to the active input', () => {
	vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
		const expanded = this.firstElementChild?.firstElementChild?.getAttribute('aria-expanded')
		return expanded === 'true' ? 128 : expanded === 'false' ? 35 : 0
	})
	const { container } = renderForm()
	const first = screen.getByRole<HTMLInputElement>('textbox', { name: 'First number' })
	const second = screen.getByRole<HTMLInputElement>('textbox', { name: 'Second number' })
	expect(screen.queryByRole('button', { name: 'Keyboard' })).toBeNull()
	const dock = screen.getByText('End of page').nextElementSibling!
	expect(getComputedStyle(dock).transform).toBe('translateY(100%)')
	expect(getComputedStyle(dock).transition).toContain('transform')

	act(() => first.focus())
	const toggle = screen.getByRole('button', { name: 'Keyboard' })
	expect(toggle.getAttribute('aria-expanded')).toBe('false')
	expect(getComputedStyle(dock).transform).toBe('translateY(0)')
	const keypad = document.getElementById(toggle.getAttribute('aria-controls')!)!
	expect(getComputedStyle(keypad).gridTemplateRows).toBe('0fr')
	expect(getComputedStyle(keypad).transition).toContain('grid-template-rows')
	const spacer = container.lastElementChild!
	expect(getComputedStyle(spacer).height).toBe('35px')
	expect(screen.getByText('End of page').nextElementSibling?.nextElementSibling).toBe(spacer)

	expect(fireEvent.mouseDown(toggle, { button: 0 })).toBe(false)
	fireEvent.click(toggle)
	expect(toggle.getAttribute('aria-expanded')).toBe('true')
	expect(getComputedStyle(keypad).gridTemplateRows).toBe('1fr')
	expect(getComputedStyle(spacer).height).toBe('128px')
	expect(document.activeElement).toBe(first)
	expect(fireEvent.mouseDown(keypad, { button: 0 })).toBe(false)
	const digitKey = screen.getByRole('button', { name: '3' })
	expect(getComputedStyle(digitKey).aspectRatio.replaceAll(' ', '')).toBe('1/1')
	expect(fireEvent.mouseDown(digitKey.parentElement!, { button: 0 })).toBe(false)
	expect(document.activeElement).toBe(first)
	expect(first.value).toBe('')
	fireEvent.click(digitKey)
	act(() => second.focus())
	fireEvent.click(screen.getByRole('button', { name: '6' }))
	expect(first.value).toBe('3')
	expect(second.value).toBe('6')

	fireEvent.click(toggle)
	expect(toggle.getAttribute('aria-expanded')).toBe('false')
	expect(screen.queryByRole('button', { name: '6' })).toBeNull()
	expect(getComputedStyle(spacer).height).toBe('35px')
	expect(window.localStorage.getItem('keyboardStatus')).toBe('false')
	fireEvent.click(toggle)
	act(() => screen.getByRole('button', { name: 'Check answers' }).focus())
	expect(screen.queryByRole('button', { name: 'Keyboard' })).toBeNull()
	expect(getComputedStyle(dock).transform).toBe('translateY(100%)')
	expect(getComputedStyle(keypad).gridTemplateRows).toBe('1fr')
	expect(getComputedStyle(spacer).height).toBe('0px')
})
*/

it('falls back to the default for a saved string and stores the next toggle as a boolean', () => {
	window.localStorage.setItem('keyboardStatus', 'open')
	renderForm()
	act(() => screen.getByRole('textbox', { name: 'Precision number' }).focus())
	const toggle = screen.getByRole('button', { name: 'Keyboard' })
	expect(toggle.getAttribute('aria-expanded')).toBe('false')
	fireEvent.click(toggle)
	expect(toggle.getAttribute('aria-expanded')).toBe('true')
	expect(window.localStorage.getItem('keyboardStatus')).toBe('true')
})

it('defaults to open on narrow screens and restores an explicit choice after remounting', () => {
	const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
	Object.defineProperty(window, 'matchMedia', {
		configurable: true,
		value: (query: string) => ({ matches: query === '(max-width:800px)', addEventListener: vi.fn(), removeEventListener: vi.fn() }),
	})
	try {
		const page = renderForm()
		act(() => screen.getByRole('textbox', { name: 'Precision number' }).focus())
		const toggle = screen.getByRole('button', { name: 'Keyboard' })
		expect(toggle.getAttribute('aria-expanded')).toBe('true')
		expect(window.localStorage.getItem('keyboardStatus')).toBeNull()
		fireEvent.click(toggle)
		page.unmount()

		renderForm()
		act(() => screen.getByRole('textbox', { name: 'Precision number' }).focus())
		expect(screen.getByRole('button', { name: 'Keyboard' }).getAttribute('aria-expanded')).toBe('false')
	} finally {
		cleanup()
		if (matchMedia) Object.defineProperty(window, 'matchMedia', matchMedia)
		else Reflect.deleteProperty(window, 'matchMedia')
	}
})
