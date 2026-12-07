// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import type { Equation } from '@step-wise/cas'
import { Form, useFieldDomainValue, useFieldInputValue } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'
import type { EquationInputValue } from '@step-wise/math-input-value'

import { EquationInput, interpretEquationInputValue } from '../index.ts'

afterEach(cleanup)

function EquationResult() {
	const inputValue = useFieldInputValue<EquationInputValue>('answer')
	const domainValue = useFieldDomainValue<Equation>('answer')
	return <>
		<output data-testid="input-value">{JSON.stringify(inputValue)}</output>
		<output data-testid="domain-value">{domainValue?.toString()}</output>
	</>
}

function renderEquation() {
	const onSubmit = vi.fn()
	render(<VirtualKeyboardProvider defaultOpen>
		<Form<{ answer: EquationInputValue }, { answer: Equation }> interpretInputValue={interpretEquationInputValue} onSubmit={onSubmit}>
			<EquationInput fieldId="answer" label="Equation" preset="basic" features={{ division: true, brackets: true, subscripts: true }} />
			<EquationResult />
			<button type="submit">Check</button>
		</Form>
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>)
	const editor = screen.getByRole('textbox', { name: 'Equation' })
	return { editor, onSubmit }
}

const domain = () => screen.getByTestId('domain-value').textContent
const input = () => JSON.parse(screen.getByTestId('input-value').textContent!)
const paste = (editor: HTMLElement, text: string) => fireEvent.paste(editor, { clipboardData: { getData: () => text } })

it('enables equals on the basic keypad and renders a centered equation', async () => {
	const { editor, onSubmit } = renderEquation()
	act(() => editor.focus())
	fireEvent.keyDown(editor, { key: 'x' })
	const equals = screen.getByRole<HTMLButtonElement>('button', { name: 'Equals' })
	expect(equals.disabled).toBe(false)
	fireEvent.click(equals)
	fireEvent.keyDown(editor, { key: '2' })
	expect(editor.querySelector('.katex-html .mrel')?.textContent).toBe('=')
	expect(getComputedStyle(editor.firstElementChild!).marginInline).toBe('auto')
	expect(input()).toEqual({ type: 'Equation', value: ['x=2'] })
	expect(domain()).toBe('x=2')

	fireEvent.click(screen.getByRole('button', { name: 'Check' }))
	await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
	expect(onSubmit.mock.calls[0][0].domainValues.answer.left.toString()).toBe('x')
})

it('round-trips an equation through copy, cut, paste, undo, and redo', () => {
	const { editor } = renderEquation()
	act(() => editor.focus())
	paste(editor, '2/3=x')
	const original = input()
	expect(original.value[1]).toMatchObject({ type: 'Fraction', numerator: ['2'], denominator: ['3'] })
	const selectAll = () => fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	const setData = vi.fn()
	selectAll()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenLastCalledWith('text/plain', '2/3=x')
	fireEvent.cut(editor, { clipboardData: { setData } })
	expect(input().value).toEqual([''])
	expect(setData).toHaveBeenLastCalledWith('text/plain', '2/3=x')

	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true })
	expect(input()).toEqual(original)
	fireEvent.keyDown(editor, { key: 'z', ctrlKey: true, shiftKey: true })
	expect(input().value).toEqual([''])
	paste(editor, setData.mock.lastCall?.[1])
	expect(input()).toEqual(original)
})

it('permits a literal equals sign in a subscript through typing and copy-paste', () => {
	const { editor } = renderEquation()
	act(() => editor.focus())
	for (const key of ['x', '_', 'a', '=', 'b', 'ArrowRight', '=', '2']) fireEvent.keyDown(editor, { key })
	expect(input().value).toEqual(['x', { type: 'SubSup', subscript: 'a=b' }, '=2'])
	expect(domain()).toContain('=2')
	fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
	const setData = vi.fn()
	fireEvent.copy(editor, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledWith('text/plain', 'x_(a=b)=2')
	paste(editor, 'x_(a=b)=2')
	expect(input().value).toEqual(['x', { type: 'SubSup', subscript: 'a=b' }, '=2'])
})

it.each([
	['x+2', 'Enter an equation with an equals sign.'],
	['x=1=2', 'Use exactly one equals sign.'],
	['(x=2)', 'Put the equals sign between the two sides of the equation.'],
	['(x=2)/3', 'Put the equals sign between the two sides of the equation.'],
	['=2', 'Enter an expression to the left of the equals sign.'],
	['x=', 'Enter an expression to the right of the equals sign.'],
])('keeps %s editable and shows its validation feedback on submit', async (text, message) => {
	const { editor, onSubmit } = renderEquation()
	paste(editor, text)
	expect(input().value).not.toEqual([''])
	expect(screen.queryByText(message)).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'Check' }))
	expect(await screen.findByText(message)).toBeTruthy()
	expect(onSubmit).not.toHaveBeenCalled()
})
