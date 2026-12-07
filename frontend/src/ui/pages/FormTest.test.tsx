import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
// import { waitFor, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createTheme, ThemeProvider } from '@mui/material'

import { I18nProvider } from '@step-wise/i18n'
import { MathNotationProvider } from '@step-wise/mathematics-inputs'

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

function enterExpression() {
	fireEvent.paste(screen.getByRole('textbox', { name: 'Expression' }), { clipboardData: { getData: () => '2' } })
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

it('previews the normalized input value and its interpreted expression', () => {
	render(<ThemeProvider theme={createTheme()}>
		<MathNotationProvider locale="pl" notation={{ textFunctions: { tan: { preferred: 'tg' } } }}>
			<PageVirtualKeyboard><FormTest /></PageVirtualKeyboard>
		</MathNotationProvider>
	</ThemeProvider>)
	const editor = screen.getByRole('textbox', { name: 'Expression' })
	fireEvent.paste(editor, { clipboardData: { getData: () => 'tg(x)' } })
	expect(screen.getByText('InputValue = {"type":"Expression","value":["tan(x)"]}')).toBeTruthy()
	expect(screen.getByText('toString() = tan(x)')).toBeTruthy()
	expect(screen.getByText((_, node) => node?.tagName === 'CODE' && node.textContent!.includes('\\tan'))).toBeTruthy()

	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true })
	expect(screen.getByText('InputValue = {"type":"Expression","value":[""]}')).toBeTruthy()
	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true, shiftKey: true })
	expect(screen.getByText('toString() = tan(x)')).toBeTruthy()
})

it('previews an equation and reports a missing outer equals sign on submit', async () => {
	renderForm()
	enterExpression()
	const editor = screen.getByRole('textbox', { name: 'Equation' })
	fireEvent.paste(editor, { clipboardData: { getData: () => '(x=2)' } })
	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))
	expect(await screen.findByText('Put the equals sign between the two sides of the equation.')).toBeTruthy()

	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.paste(editor, { clipboardData: { getData: () => 'x=2' } })
	expect(screen.getByText('InputValue = {"type":"Equation","value":["x=2"]}')).toBeTruthy()
	expect(screen.getByText('toString() = x=2')).toBeTruthy()
	expect(screen.queryByText('Put the equals sign between the two sides of the equation.')).toBeNull()
})

// Re-enable these scenarios when the physics demo fields are restored.
const physicsDemo = it.skip

physicsDemo('previews a pasted unit in plain text and TeX', () => {
	renderForm()
	expect(screen.getByText('toString() = 1')).toBeTruthy()
	enterUnit('kg · m / s²')
	expect(screen.getByText('toString() = kg * m / s^2')).toBeTruthy()
	expect(screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent!.startsWith('toTex() = \\frac{'))).toBeTruthy()
})

physicsDemo('loads the dock, shared keys, and field tab labels from the package catalogs', async () => {
	renderForm('nl')
	act(() => getUnitEditor().focus())

	const toggle = await screen.findByRole('button', { name: 'Toetsenbord' })
	if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle)
	await screen.findByRole('button', { name: 'Eenheden' })
	await screen.findByRole('button', { name: 'Cursor naar links verplaatsen' })
})

physicsDemo.each([
	['', 'The unit is missing both a numerator and a denominator.'],
	['m', 'The unit is missing a denominator.'],
	['/s', 'The unit is missing a numerator.'],
	['m/s', 'The unit has a numerator and a denominator.'],
])('grades unit %j after validation', async (unit, message) => {
	renderForm()
	enterExpression()
	enterPrecision('2.0')
	enterQuantity('10 m')
	const editor = unit ? enterUnit(unit) : getUnitEditor()

	fireEvent.click(screen.getByRole('button', { name: 'Check answers' }))

	await screen.findByText(message, undefined, gradingWaitOptions)
	expect(feedbackText(editor)).toBe(message)
	expect(editor.hasAttribute('aria-invalid')).toBe(false)
})

physicsDemo('previews the precision number in plain text and TeX as it is edited', () => {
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

physicsDemo('validates the precision number on submit and grades its significant digits separately', async () => {
	renderForm()
	enterExpression()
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

physicsDemo('previews the interpreted quantity as plain text and TeX', () => {
	renderForm()
	expect(screen.getByText('No quantity available.')).toBeTruthy()
	enterQuantity('10 m')
	expect(screen.getByText('toString() = 10 m')).toBeTruthy()
	expect(screen.getByText('toTex() = 10\\ {\\color{#044488} {\\rm m}}')).toBeTruthy()
})

physicsDemo.each([
	['10,4 m', 'This quantity is within 0.5 m of 10 m.'],
	['9,6 m', 'This quantity is within 0.5 m of 10 m.'],
	['1040 cm', 'This quantity is within 0.5 m of 10 m.'],
	['10,6 m', 'Enter a length between 9.5 m and 10.5 m.'],
	['10 s', 'Use a unit of length.'],
])('grades %s against 10 m after successful validation', async (quantity, message) => {
	renderForm()
	enterExpression()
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
