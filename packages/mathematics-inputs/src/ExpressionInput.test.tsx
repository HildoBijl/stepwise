// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { Form, useFieldInputValue } from '@step-wise/form'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import type { ExpressionInputValue } from '@step-wise/math-input-value'

import { ExpressionInput, MathNotationProvider, interpretExpressionInputValue } from './index.ts'

const polish = { textFunctions: { tan: { preferred: 'tg', aliases: ['tangens'] } } } as const
const english = {}
const initial: { expression: ExpressionInputValue } = { expression: { type: 'Expression', value: ['tan(x)'] } }

function Value() {
	const value = useFieldInputValue<ExpressionInputValue>('expression')
	return <output data-testid="canonical-input">{JSON.stringify(value?.value)}</output>
}

function Scenario({ locale, loaded = false }: { locale: 'en' | 'pl', loaded?: boolean }) {
	return <MathNotationProvider locale={locale} notation={locale === 'pl' ? polish : english}>
		<VirtualKeyboardProvider>
			<Form<{ expression: ExpressionInputValue }> initialInputValues={loaded ? initial : undefined} interpretInputValue={interpretExpressionInputValue} onSubmit={() => {}}>
				<ExpressionInput fieldId="expression" label="Expression" />
				<Value />
			</Form>
		</VirtualKeyboardProvider>
	</MathNotationProvider>
}

const canonical = () => screen.getByTestId('canonical-input').textContent
const displayed = () => screen.getByRole('textbox').querySelector('.katex-html')?.textContent?.replaceAll('\u200b', '')

it.each(['dot', 'hat'])('centers the caret in an empty %s accent and shortens it', accent => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		if (this.hasAttribute('data-math-marker') && this.closest('.katex-accent')) return new DOMRect(10, 4, 12, 20)
		return new DOMRect(0, 0, 80, 30)
	})
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of `${accent}(`) fireEvent.keyDown(editor, { key })
	const caret = () => getComputedStyle(editor.querySelector('[data-math-caret]')!)
	const placeholder = editor.querySelector('.MathEditor-emptySlot')!
	expect(getComputedStyle(placeholder).visibility).toBe('hidden')
	expect(caret().left).toBe('16px')
	expect(caret().top).toBe('7px')
	expect(caret().height).toBe('15px')

	fireEvent.keyDown(editor, { key: 'x' })
	expect(caret().left).toBe('22px')
	expect(caret().top).toBe('7px')
	expect(caret().height).toBe('15px')
})

it('scales brackets around a fraction and keeps both delimiters measurable', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		if (this.classList.contains('mopen')) return new DOMRect(10, 0, 5, 40)
		if (this.classList.contains('mclose')) return new DOMRect(60, 0, 5, 40)
		return new DOMRect(0, 0, 75, 20)
	})
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of ['(', '2', '/', '3', 'ArrowRight', ')', '^', '2']) fireEvent.keyDown(editor, { key })
	const delimiters = editor.querySelectorAll('.katex-html .delimsizing')
	expect([...delimiters].map(delimiter => delimiter.textContent)).toEqual(['(', ')'])
	const caret = () => getComputedStyle(editor.querySelector('[data-math-caret]')!)
	for (const key of ['Home', 'Home']) fireEvent.keyDown(editor, { key })
	expect(caret().left).toBe('10px')
	expect(caret().height).toBe('40px')
	for (let press = 0; press < 4; press++) fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(caret().left).toBe('60px')
	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(caret().left).toBe('65px')
})

it('uses Up after a closing bracket to enter the exponent outside the brackets', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		if (this.classList.contains('mclose')) return new DOMRect(45, 10, 5, 40)
		if (this.hasAttribute('data-math-marker') && this.textContent === '2') {
			return new DOMRect(this.closest('.msupsub') ? 75 : 50, 0, 5, 20)
		}
		return new DOMRect(0, 20, 75, 20)
	})
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of ['(', '2', '/', '3', 'ArrowRight', ')', '^', '2', 'Home', 'ArrowLeft', 'ArrowUp', '7']) {
		fireEvent.keyDown(editor, { key })
	}
	expect(canonical()).toContain('"numerator":["2"]')
	expect(canonical()).toContain('"superscript":["72"]')
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

it('rehydrates untouched values and keeps their canonical representation on a locale change', () => {
	const view = render(<Scenario locale="en" loaded />)
	expect(displayed()).toContain('tan(x)')
	view.rerender(<Scenario locale="pl" loaded />)
	expect(displayed()).toContain('tg(x)')
	expect(canonical()).toBe('["tan(x)"]')
})

it('keeps edited text and recomputes its canonical value when the locale changes', () => {
	const view = render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	fireEvent.paste(editor, { clipboardData: { getData: () => 'tg(x)' } })
	expect(canonical()).toBe('["tg(x)"]')
	view.rerender(<Scenario locale="pl" />)
	expect(displayed()).toContain('tg(x)')
	expect(canonical()).toBe('["tan(x)"]')

	for (const key of ['Home', 'ArrowRight', 'ArrowRight', 'Delete']) fireEvent.keyDown(editor, { key })
	expect(canonical()).toBe('["tgx)"]')
	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true })
	expect(canonical()).toBe('["tan(x)"]')
})

it('drops an empty superscript without removing a filled subscript or adding an undo step', () => {
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	for (const key of ['x', '_', '2', ' ', '^']) fireEvent.keyDown(editor, { key })
	expect(canonical()).toBe('["x",{"type":"SubSup","subscript":"2","superscript":[""]},""]')
	expect(editor.querySelector('.MathEditor-emptySlot')).toBeNull()

	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(canonical()).toBe('["x",{"type":"SubSup","subscript":"2"},""]')
	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true })
	expect(canonical()).toBe('["x"]')
	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true, shiftKey: true })
	expect(canonical()).toBe('["x",{"type":"SubSup","subscript":"2"},""]')
})

it('cleans up an empty script when the editor loses focus', () => {
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of ['x', '^']) fireEvent.keyDown(editor, { key })
	expect(canonical()).toContain('superscript')
	act(() => editor.blur())
	expect(canonical()).toBe('["x"]')
})

it('centers the caret in the active root slot and keeps the other slot visible', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 20, 20))
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of 'root(') fireEvent.keyDown(editor, { key })
	const slots = () => [...editor.querySelectorAll<HTMLElement>('.MathEditor-emptySlot')]
	const activeSlot = () => slots().find(slot => getComputedStyle(slot).visibility === 'hidden')
	expect(slots().map(slot => getComputedStyle(slot).visibility).sort()).toEqual(['hidden', 'visible'])
	expect(getComputedStyle(editor.querySelector('[data-math-caret]')!).left).toBe('10px')
	const degree = activeSlot()

	fireEvent.keyDown(editor, { key: 'ArrowRight' })
	expect(slots().map(slot => getComputedStyle(slot).visibility).sort()).toEqual(['hidden', 'visible'])
	expect(activeSlot()).not.toBe(degree)
	const caret = getComputedStyle(editor.querySelector('[data-math-caret]')!)
	expect(parseFloat(caret.left)).toBeCloseTo(8.8)
	expect(caret.height).toBe('17px')
	act(() => editor.blur())
	expect(slots().map(slot => getComputedStyle(slot).visibility)).toEqual(['visible', 'visible'])
})

it('shortens the caret throughout a filled radicand and uses the local height in a nested script', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 20, 20))
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	fireEvent.paste(editor, { clipboardData: { getData: () => 'sqrt(xx^2)' } })

	const height = () => getComputedStyle(editor.querySelector('[data-math-caret]')!).height
	expect(height()).toBe('20px')
	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(height()).toBe('17px')
	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(height()).toBe('20px')
	fireEvent.keyDown(editor, { key: 'Home' })
	expect(height()).toBe('20px')
	for (const key of ['Home', 'ArrowRight', 'ArrowRight']) {
		fireEvent.keyDown(editor, { key })
		expect(height()).toBe('17px')
	}
})

it('reserves the empty fraction slots and hides the square under the caret', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 20, 20))
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: '/' })
	const slots = [...editor.querySelectorAll('.MathEditor-emptySlot')]
	const hidden = () => slots.filter(slot => getComputedStyle(slot).visibility === 'hidden')
	expect(slots).toHaveLength(2)
	expect(hidden()).toHaveLength(1)
	const [denominator] = hidden()
	expect(getComputedStyle(editor.querySelector('[data-math-caret]')!).left).toBe('10px')

	fireEvent.keyDown(editor, { key: 'ArrowUp' })
	expect(hidden()).toHaveLength(1)
	expect(hidden()[0]).not.toBe(denominator)
})
