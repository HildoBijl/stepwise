// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { type FormStore, Form, useFormStore } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'
import type { Unit } from '@step-wise/physics-core'
import { type UnitInputValue, unitInputValueAdapter } from '@step-wise/physics-value-types'

import { UnitInput } from './UnitInput.tsx'

type InputValues = { unit: UnitInputValue }
type DomainValues = { unit: Unit }

function replaceUnit(editor: HTMLElement, text: string) {
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.paste(editor, { clipboardData: { getData: () => text } })
}

function renderUnit(text?: string) {
	const onSubmit = vi.fn()
	let store!: FormStore<InputValues, DomainValues>
	function CaptureStore() {
		store = useFormStore<InputValues, DomainValues>()
		return null
	}
	render(<VirtualKeyboardProvider defaultOpen>
		<Form<InputValues, DomainValues> interpretInputValue={unitInputValueAdapter.interpret} onSubmit={onSubmit}>
			<UnitInput fieldId="unit" label="Unit" required={false} />
			<button type="submit">Submit</button>
			<CaptureStore />
		</Form>
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>)
	const editor = screen.getByRole('textbox', { name: 'Unit' })
	if (text !== undefined) replaceUnit(editor, text)
	return { editor, readUnit: () => store.getFieldDomainValue('unit'), onSubmit }
}

afterEach(cleanup)

it('displays unit aliases as symbols and keeps the caret at the end of a paste', () => {
	const { editor } = renderUnit()
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'm' })
	fireEvent.keyDown(editor, { key: 'u' })
	expect(editor.textContent).toBe('μ')

	replaceUnit(editor, 'mum * kg')
	expect(editor.textContent).toBe('μm · kg')
	expect(document.getSelection()?.focusNode?.textContent).toBe('g')
	expect(document.getSelection()?.focusOffset).toBe(1)
})

it('pastes a fraction at the caret and keeps the existing factors after it', () => {
	const { editor, readUnit } = renderUnit('k*g')
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'Home' })
	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	fireEvent.paste(editor, { clipboardData: { getData: () => 'm / s' } })

	expect(readUnit()?.toString()).toBe('km / s * g')
	const selection = document.getSelection()
	expect(selection?.focusNode?.textContent).toBe('s')
	expect(selection?.focusOffset).toBe(1)
})

it('cuts a selection spanning more than one unit factor', () => {
	const { editor } = renderUnit('km*s')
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
	const { editor } = renderUnit()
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
	const { editor, readUnit } = renderUnit()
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
	expect(readUnit()?.toString()).toBe('s^2')
	press('Toggle minus sign')
	expect(readUnit()?.toString()).toBe('1 / s^2')
})

it('places the caret inside the superscript when starting or revisiting an exponent', () => {
	const { editor } = renderUnit()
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
	const { editor } = renderUnit()
	act(() => editor.focus())
	replaceUnit(editor, '1/s')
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
	const { editor } = renderUnit('m * g^2')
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
	const { editor } = renderUnit('m')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	key('End')
	key('*')
	key('*')
	key('*')
	const markers = [...editor.querySelectorAll('[data-unit-missing-base]')]
	const opacities = () => markers.map(marker => getComputedStyle(marker).opacity)
	expect(opacities()).toEqual(['0.35', '0.35', '0'])
	const widths = () => markers.map(marker => getComputedStyle(marker.parentElement!).width)
	const initialWidths = widths()
	expect(getComputedStyle(markers[2].parentElement!).textAlign).toBe('center')
	expect(editor.querySelector('[data-unit-active-slot]')).toBe(markers[2].parentElement)
	expect(document.getSelection()?.focusNode?.parentElement).toBe(markers[2].previousElementSibling)
	key('ArrowLeft')
	expect(opacities()).toEqual(['0.35', '0', '0.35'])
	expect(widths()).toEqual(initialWidths)
	expect(editor.querySelector('[data-unit-active-slot]')).toBe(markers[1].parentElement)
	expect(document.getSelection()?.focusNode?.parentElement).toBe(markers[1].previousElementSibling)
	fireEvent.keyDown(editor, { key: 'ArrowRight', shiftKey: true })
	expect(opacities()).toEqual(['0.35', '0.35', '0.35'])
	expect(editor.querySelector('[data-unit-active-slot]')).toBeNull()
})

it('enables digits in an empty unit factor after moving into its exponent', () => {
	const { editor } = renderUnit('m')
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
	const { editor } = renderUnit('m ** s')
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
	const { editor, readUnit } = renderUnit('m^2 * s')
	act(() => editor.focus())
	const key = (key: string) => fireEvent.keyDown(editor, { key })
	key('End')
	key('ArrowLeft')
	key('Backspace')
	expect(readUnit()?.toString()).toBe('m^2 * s')

	key('Backspace')
	expect(editor.querySelector('sup')).toBeNull()
	key('ArrowRight')
	expect(editor.querySelector('sup')).toBeNull()
	key('Backspace')
	expect(readUnit()?.toString()).toBe('ms')
})

it('joins unit symbols when deleting a fraction bar even if the result is unknown', () => {
	const { editor, readUnit } = renderUnit('kg * m * s')
	act(() => editor.focus())
	const key = (key: string, shiftKey = false) => fireEvent.keyDown(editor, { key, shiftKey })
	key('Home')
	key('ArrowRight')
	key('ArrowRight')
	key('/')
	expect(readUnit()?.toString()).toBe('kg / m * s')

	key('Backspace')
	expect(editor.textContent).toBe('kgm · s')
	expect(readUnit()).toBeUndefined()
	key('/')
	key('ArrowLeft', true)
	key('Delete')
	expect(editor.textContent).toBe('kgm · s')
})

it('shows a unit validation message on submission for an unrecognized symbol', async () => {
	const { editor, onSubmit } = renderUnit()
	fireEvent.keyDown(editor, { key: 'q' })
	expect(editor.getAttribute('aria-describedby')).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
	await screen.findByText('Enter a valid unit.')
	expect(editor.getAttribute('aria-invalid')).toBe('true')
	expect(onSubmit).not.toHaveBeenCalled()
})

it.each(['*m', 'm**s', 'm*', 'm/s*', 'm/'])('blocks submission for a missing unit factor in %j', async unit => {
	const { editor, readUnit, onSubmit } = renderUnit(unit)
	expect(readUnit()).toBeUndefined()

	fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

	await screen.findByText('Fill in the missing unit factor.')
	expect(editor.getAttribute('aria-invalid')).toBe('true')
	expect(document.getElementById(editor.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Fill in the missing unit factor.')
	expect(onSubmit).not.toHaveBeenCalled()
})
