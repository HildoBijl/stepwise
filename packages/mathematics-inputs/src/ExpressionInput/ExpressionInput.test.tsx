// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { Form, useFieldInputValue } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'
import { type ExpressionInputValue, parseExpressionInputValue } from '@step-wise/math-input-value'

import { type ExpressionInputProps, ExpressionInput, MathNotationProvider, interpretExpressionInputValue } from '../index.ts'

const polish = { textFunctions: { tan: { preferred: 'tg', aliases: ['tangens'] } } } as const
const initial: { expression: ExpressionInputValue } = { expression: { type: 'Expression', value: ['tan(x)'] } }

function Value() {
	const value = useFieldInputValue<ExpressionInputValue>('expression')
	return <output data-testid="canonical-input">{JSON.stringify(value?.value)}</output>
}

function Scenario({ locale, loaded = false, keyboard = false, preset, features }: {
	locale: 'en' | 'nl' | 'de' | 'pl', loaded?: boolean, keyboard?: boolean, preset?: ExpressionInputProps['preset'], features?: ExpressionInputProps['features']
}) {
	return <MathNotationProvider locale={locale} notation={locale === 'pl' ? polish : undefined}>
		<VirtualKeyboardProvider defaultOpen={keyboard}>
			<Form<{ expression: ExpressionInputValue }> initialInputValues={loaded ? initial : undefined} interpretInputValue={interpretExpressionInputValue} onSubmit={() => {}}>
				<ExpressionInput fieldId="expression" label="Expression" preset={preset} features={features} />
				<Value />
			</Form>
			{keyboard && <VirtualKeyboardDock />}
		</VirtualKeyboardProvider>
	</MathNotationProvider>
}

const canonical = () => screen.getByTestId('canonical-input').textContent
const displayed = () => screen.getByRole('textbox').querySelector('.katex-html')?.textContent?.replaceAll('\u200b', '')

it('copies canonical text for a browser selection in a display-only expression', () => {
	render(<MathNotationProvider locale="pl" notation={polish}>
		<VirtualKeyboardProvider>
			<Form displayOnly initialInputValues={{ expression: parseExpressionInputValue('(2/3)+tan(x)') }}
				interpretInputValue={interpretExpressionInputValue} onSubmit={() => {}}>
				<ExpressionInput fieldId="expression" label="Expression" />
			</Form>
		</VirtualKeyboardProvider>
	</MathNotationProvider>)
	const editor = screen.getByRole('group', { name: 'Expression' })
	expect(editor.tabIndex).toBe(-1)
	editor.focus()
	expect(document.activeElement).not.toBe(editor)
	const math = editor.querySelector('.katex-html')!
	expect(math.textContent).toContain('tg')

	const selection = document.getSelection()!
	const setData = vi.fn()
	selection.selectAllChildren(math)
	fireEvent.copy(document.body, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', '(2/3)+tan(x)')

	const x = [...math.querySelectorAll('[data-math-marker]')].find(element => element.textContent === 'x')!.firstChild!.firstChild!
	selection.setBaseAndExtent(x, 0, x, 1)
	setData.mockClear()
	fireEvent.copy(document.body, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledExactlyOnceWith('text/plain', 'x')
})

it('shows the math layout and leaves plain e available on the Letters keyboard', () => {
	render(<Scenario locale="en" keyboard />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	const mathTab = screen.getByRole('button', { name: 'Math' })
	expect(mathTab.textContent).toBe('2 + 3')
	const keypad = document.getElementById(mathTab.getAttribute('aria-controls')!)!
	const keys = [...keypad.querySelectorAll('button')]
	expect(keys).toHaveLength(39)
	expect(keys[0].dataset.keyTone).toBe('secondary')
	expect(keys[10].textContent).toBe('4')
	expect(keys[18].getAttribute('aria-label')).toBe('Logarithm with editable base')
	const base10Label = screen.getByRole('button', { name: 'Base-10 logarithm' }).querySelector('text')!
	const indexedLabel = keys[18].querySelector('text')!
	expect(indexedLabel.getAttribute('font-size')).toBe(base10Label.getAttribute('font-size'))
	expect(indexedLabel.querySelector('tspan')?.textContent).toBe('n')
	expect(keys[35].style.gridColumn).toBe('span 2')
	expect(keys[35].childElementCount).toBe(0)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Euler’s number' }).disabled).toBe(false)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Plus or minus' }).disabled).toBe(true)
	expect(screen.queryByRole('button', { name: 'Greek' })).toBeNull()

	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))
	const key = (name: string) => screen.getByRole('button', { name })
	expect(key('Decimal separator').style.gridRow).toBe('1')
	expect(key('Backspace').style.gridRow).toBe('2')
	expect(key('Backspace').style.gridColumnEnd).toBe('span 3')
	expect(key('Equals').style.gridRow).toBe('3')
	expect(key('a').style.gridColumnStart).toBe('2')
	expect(key('Space').style.gridColumnEnd).toBe('span 7')
	expect(key('Space').childElementCount).toBe(0)
	expect(key('Multiply').style.gridRow).toBe('5')
	expect(key('e').querySelector('text')?.getAttribute('font-family')).toBe('KaTeX_Main, serif')
	fireEvent.click(screen.getByRole('button', { name: 'e' }))
	expect(canonical()).toBe('["e"]')
})

it('keeps the numeric keypad and constants available without letter tabs', () => {
	render(<Scenario locale="en" keyboard preset="numeric" />)
	act(() => screen.getByRole('textbox').focus())
	expect(screen.queryByRole('button', { name: 'Letters' })).toBeNull()
	expect(screen.queryByRole('button', { name: 'Greek' })).toBeNull()
	for (const name of ['sin', 'Square root', 'Base-10 logarithm', 'Logarithm with editable base', 'Pi']) {
		expect(screen.getByRole<HTMLButtonElement>('button', { name }).disabled).toBe(false)
	}
	const euler = screen.getByRole('button', { name: 'Euler’s number' }) as HTMLButtonElement
	expect(euler.disabled).toBe(false)
	expect(euler.querySelector('text')?.getAttribute('font-family')).toBe('KaTeX_Math, serif')
	expect(euler.querySelector('text')?.getAttribute('font-style')).toBe('italic')
	fireEvent.click(euler)
	expect(canonical()).toBe('["e"]')
})

it('applies overrides over the preset without taking away physical letter keys', () => {
	render(<Scenario locale="en" keyboard preset="basic" features={{ roots: true, addition: false, plusMinus: true }} />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	expect(screen.queryByRole('button', { name: 'Letters' })).toBeNull()
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Plus' }).disabled).toBe(true)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Plus or minus' }).disabled).toBe(false)
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Euler’s number' }).disabled).toBe(true)
	for (const key of 'sqrt(2') fireEvent.keyDown(editor, { key })
	expect(canonical()).toContain('"radicand":["2"]')
})

it.each([['en', '.'], ['nl', ','], ['de', ',']] as const)('uses the %s decimal separator on both keypads and keeps a canonical period', (locale, separator) => {
	render(<Scenario locale={locale} keyboard features={{ decimal: true }} />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	const decimalKey = () => screen.getByRole('button', { name: 'Decimal separator' })
	expect(decimalKey().textContent).toBe(separator)
	fireEvent.click(decimalKey())
	fireEvent.keyDown(editor, { key: '5' })
	expect(displayed()).toBe(`${separator}5`)
	expect(canonical()).toBe('[".5"]')

	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))
	expect(decimalKey().textContent).toBe(separator)
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.click(screen.getByRole('button', { name: '1' }))
	fireEvent.click(decimalKey())
	fireEvent.keyDown(editor, { key: '5' })
	expect(displayed()).toBe(`1${separator}5`)
	expect(canonical()).toBe('["1.5"]')
	const setData = vi.fn()
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledWith('text/plain', '1.5')

	fireEvent.keyDown(editor, { key: '1' })
	fireEvent.keyDown(editor, { key: ',' })
	fireEvent.keyDown(editor, { key: '5' })
	expect(displayed()).toBe(`1${separator}5`)
	expect(canonical()).toBe('["1.5"]')
})

it('disables decimal entry by default on both keypads, physical keys, and paste', () => {
	render(<Scenario locale="nl" keyboard />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	const decimalKey = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Decimal separator' })
	expect(decimalKey().disabled).toBe(true)
	fireEvent.click(screen.getByRole('button', { name: 'Letters' }))
	expect(decimalKey().disabled).toBe(true)
	for (const key of ['1', '.', ',', '5']) fireEvent.keyDown(editor, { key })
	expect(canonical()).toBe('["15"]')
	fireEvent.paste(editor, { clipboardData: { getData: () => '1,5' } })
	expect(canonical()).toBe('["15"]')
})

it('lays the Greek keypad out in three rows with wide Backspace and Shift', () => {
	render(<Scenario locale="en" keyboard features={{ greek: true }} />)
	act(() => screen.getByRole('textbox').focus())
	const tab = screen.getByRole('button', { name: 'Greek' })
	fireEvent.click(tab)
	const keypad = document.getElementById(tab.getAttribute('aria-controls')!)!
	const row = (index: number) => [...keypad.querySelectorAll('button')]
		.filter(key => key.style.gridRow === String(index)).map(key => key.getAttribute('aria-label'))
	expect(row(1)).toEqual([...('αβγδεζηθι'), 'Backspace'])
	expect(row(2)).toEqual([...('κλμνξοπρσ'), 'Move caret up'])
	expect(row(3)).toEqual(['Shift', ...('τυφχψω'), 'Move caret left', 'Move caret down', 'Move caret right'])
	const backspace = screen.getByRole('button', { name: 'Backspace' })
	expect(backspace.style.gridColumn).toBe('10 / span 2')
	const shift = screen.getByRole('button', { name: 'Shift' })
	expect(shift.style.gridColumn).toBe('1 / span 2')
	for (const key of [backspace, shift, screen.getByRole('button', { name: 'α' })]) {
		const icon = getComputedStyle(key.querySelector('svg')!)
		expect(icon.width).toBe('26.4px')
		expect(icon.height).toBe('26.4px')
	}
	fireEvent.click(shift)
	fireEvent.click(screen.getByRole('button', { name: 'Γ' }))
	expect(canonical()).toBe('["Γ"]')
	expect(shift.getAttribute('aria-pressed')).toBe('false')
})

it.each(['dot', 'hat'])('centers the caret in an empty %s accent and shortens it', accent => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		if (this.hasAttribute('data-math-marker') && this.closest('.katex-accent')) return new DOMRect(10, 4, 12, 20)
		return new DOMRect(0, 0, 80, 30)
	})
	render(<Scenario locale="en" features={{ accents: true }} />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	for (const key of `${accent}(`) fireEvent.keyDown(editor, { key })
	const caret = () => getComputedStyle(editor.querySelector('[data-math-caret]')!)
	const placeholder = editor.querySelector('.MathEditor-emptySlot')!
	expect(getComputedStyle(placeholder).visibility).toBe('hidden')
	expect(caret().left).toBe('16px')
	expect(caret().top).toBe('8px')
	expect(caret().height).toBe('15px')

	fireEvent.keyDown(editor, { key: 'x' })
	expect(caret().left).toBe('22px')
	expect(caret().top).toBe('8px')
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

it('keeps regular function spacing with scalable brackets and individual letter markers', () => {
	render(<Scenario locale="en" />)
	const editor = screen.getByRole('textbox')
	fireEvent.paste(editor, { clipboardData: { getData: () => 'sin(3+5)+x' } })
	const name = editor.querySelector('.katex-html .mop')!
	expect(name.textContent).toBe('sin')
	expect([...name.querySelectorAll('[data-math-marker]')].map(marker => marker.textContent)).toEqual(['s', 'i', 'n'])
	expect(name.nextElementSibling?.classList.contains('mopen')).toBe(true)
	expect(name.nextElementSibling?.nextElementSibling?.querySelector('.minner .mopen')?.textContent).toBe('(')
	const plusSigns = [...editor.querySelectorAll('.katex-html .mbin')]
	expect(plusSigns.map(plus => plus.textContent)).toEqual(['+', '+'])
})

it('enables Up and Down for an adjacent fraction and disables both across intervening text', () => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		if (this.hasAttribute('data-math-marker') && this.textContent === '2') return new DOMRect(10, 0, 10, 10)
		if (this.hasAttribute('data-math-marker') && this.textContent === '3') return new DOMRect(10, 30, 10, 10)
		return new DOMRect(25, 15, 10, 10)
	})
	render(<Scenario locale="en" keyboard />)
	const editor = screen.getByRole('textbox')
	act(() => editor.focus())
	fireEvent.paste(editor, { clipboardData: { getData: () => '2/3+4+5' } })
	const up = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret up' })
	const down = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Move caret down' })
	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(up().disabled).toBe(true)
	expect(down().disabled).toBe(true)

	fireEvent.keyDown(editor, { key: 'Home' })
	expect(up().disabled).toBe(false)
	expect(down().disabled).toBe(false)
	fireEvent.click(down())
	fireEvent.keyDown(editor, { key: '7' })
	expect(canonical()).toMatch(/"denominator":\["(?:73|37)"\]/)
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
	expect(caret.height).toBe('16px')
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
	expect(height()).toBe('16px')
	fireEvent.keyDown(editor, { key: 'ArrowLeft' })
	expect(height()).toBe('20px')
	fireEvent.keyDown(editor, { key: 'Home' })
	expect(height()).toBe('20px')
	for (const key of ['Home', 'ArrowRight', 'ArrowRight']) {
		fireEvent.keyDown(editor, { key })
		expect(height()).toBe('16px')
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
