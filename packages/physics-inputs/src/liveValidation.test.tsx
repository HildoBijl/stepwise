// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { type LiveValidation, Form } from '@step-wise/form'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import { PrecisionNumber, Quantity, Unit } from '@step-wise/physics-core'
import { type PrecisionNumberInputValue, type QuantityInputValue, type UnitInputValue, precisionNumberInputValueAdapter, quantityInputValueAdapter, unitInputValueAdapter } from '@step-wise/physics-value-types'

import { PrecisionNumberInput, QuantityInput, UnitInput } from './index.ts'

type InputValues = { number: PrecisionNumberInputValue, unit: UnitInputValue, quantity: QuantityInputValue }

function renderFields(liveValidation?: LiveValidation) {
	const validateNumber = vi.fn(() => ({ valid: false as const, feedback: 'Choose a different number.' }))
	const validateUnit = vi.fn(() => ({ valid: false as const, feedback: 'Choose a different unit.' }))
	const validateQuantity = vi.fn(() => ({ valid: false as const, feedback: 'Choose a different quantity.' }))
	render(<VirtualKeyboardProvider>
		<Form<InputValues> onSubmit={() => {}} interpretInputValue={input => {
			if (input.type === 'PrecisionNumber') return precisionNumberInputValueAdapter.interpret(input)
			if (input.type === 'Unit') return unitInputValueAdapter.interpret(input)
			return quantityInputValueAdapter.interpret(input)
		}}>
			<PrecisionNumberInput fieldId="number" label="Number" liveValidation={liveValidation} staleFeedback="hide" validateDomainValue={validateNumber} />
			<UnitInput fieldId="unit" label="Unit" liveValidation={liveValidation} validateDomainValue={validateUnit} />
			<QuantityInput fieldId="quantity" label="Quantity" liveValidation={liveValidation} validateDomainValue={validateQuantity} />
		</Form>
	</VirtualKeyboardProvider>)
	return { validateNumber, validateUnit, validateQuantity }
}

function paste(label: string, value: string) {
	const input = screen.getByRole('textbox', { name: label })
	act(() => input.focus())
	fireEvent.keyDown(input, { key: 'a', ctrlKey: true })
	fireEvent.paste(input, { clipboardData: { getData: () => value } })
	return input
}

afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

it('runs the custom validators after the configured live-validation delay', async () => {
	vi.useFakeTimers()
	const { validateNumber, validateUnit, validateQuantity } = renderFields(100)
	await act(() => vi.advanceTimersByTimeAsync(100))
	expect(validateNumber).not.toHaveBeenCalled()
	expect(validateUnit).not.toHaveBeenCalled()
	expect(validateQuantity).not.toHaveBeenCalled()

	const number = paste('Number', '2')
	paste('Unit', 'm')
	paste('Quantity', '10 m')
	expect(number.getAttribute('aria-busy')).toBe('true')

	await act(() => vi.advanceTimersByTimeAsync(99))
	expect(validateNumber).not.toHaveBeenCalled()
	expect(validateUnit).not.toHaveBeenCalled()
	expect(validateQuantity).not.toHaveBeenCalled()
	await act(() => vi.advanceTimersByTimeAsync(1))

	expect(validateNumber).toHaveBeenCalledWith(expect.objectContaining({ domainValue: expect.any(PrecisionNumber) }))
	expect(validateUnit).toHaveBeenCalledWith(expect.objectContaining({ domainValue: expect.any(Unit) }))
	expect(validateQuantity).toHaveBeenCalledWith(expect.objectContaining({ domainValue: expect.any(Quantity) }))
	expect(number.getAttribute('aria-invalid')).toBe('true')
	expect(screen.getByText('Choose a different number.')).toBeTruthy()
	expect(screen.getByText('Choose a different unit.')).toBeTruthy()
	expect(screen.getByText('Choose a different quantity.')).toBeTruthy()

	paste('Number', '3')
	paste('Unit', 's')
	expect(screen.queryByText('Choose a different number.')).toBeNull()
	expect(screen.getByText('Choose a different unit.')).toBeTruthy()
})

it('leaves live validation off unless requested', async () => {
	vi.useFakeTimers()
	const { validateNumber, validateUnit, validateQuantity } = renderFields()
	paste('Number', '2')
	paste('Unit', 'm')
	paste('Quantity', '10 m')
	await act(() => vi.advanceTimersByTimeAsync(1000))
	expect(validateNumber).not.toHaveBeenCalled()
	expect(validateUnit).not.toHaveBeenCalled()
	expect(validateQuantity).not.toHaveBeenCalled()
})
