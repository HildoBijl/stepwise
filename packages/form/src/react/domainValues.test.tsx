// @vitest-environment jsdom

import type { PropsWithChildren } from 'react'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { FieldValidationResult, FormFieldDefinition, FormInputValue } from '../fields/index.ts'
import { createFormStore } from '../store/index.ts'

import { FormProvider } from './context.tsx'
import { useFieldInputValue } from './useFieldInputValue.ts'
import { useFieldDomainValue } from './useFieldDomainValue.ts'
import { useFormDomainValues } from './useFormDomainValues.ts'

function createSetup() {
	const interpretInputValue = vi.fn((inputValue: FormInputValue) => {
		if (inputValue === '') throw new Error('Missing value')
		return Number(inputValue)
	})
	const validateDomainValue = vi.fn(({ domainValue }: { domainValue: number }): FieldValidationResult => ({ valid: domainValue > 0 }))
	const getInterpretationErrorFeedback = vi.fn(() => 'Enter a number.')
	const definition: FormFieldDefinition<{ text: string, cursor?: number }, string, number> = {
		defaultInputValue: '',
		normalizeInput: state => state.text,
		hydrateInput: text => ({ text }),
		validateDomainValue,
		getInterpretationErrorFeedback,
	}
	const store = createFormStore({ interpretInputValue, onSubmit: () => undefined })
	const wrapper = ({ children }: PropsWithChildren) => <FormProvider store={store}>{children}</FormProvider>

	return { store, wrapper, definition, interpretInputValue, validateDomainValue, getInterpretationErrorFeedback }
}

describe('domain value hooks', () => {
	it('updates field readers only when their own input value changes', () => {
		const { store, wrapper, definition } = createSetup()
		store.registerField('answer', definition)
		store.registerField('other', definition)
		store.setFieldInputValue('answer', '3')

		const onInputRender = vi.fn()
		const onDomainRender = vi.fn()
		const input = renderHook(() => {
			onInputRender()
			return useFieldInputValue<string>('answer')
		}, { wrapper })
		const domain = renderHook(() => {
			onDomainRender()
			return useFieldDomainValue<number>('answer')
		}, { wrapper })
		expect(input.result.current).toBe('3')
		expect(domain.result.current).toBe(3)
		onInputRender.mockClear()
		onDomainRender.mockClear()

		act(() => store.setFieldInputValue('other', '4'))
		expect(onInputRender).not.toHaveBeenCalled()
		expect(onDomainRender).not.toHaveBeenCalled()

		act(() => store.setFieldInputValue('answer', '5'))
		expect(input.result.current).toBe('5')
		expect(domain.result.current).toBe(5)
	})

	it('keeps a live preview in sync and shares successful and failed interpretations with validation', async () => {
		const { store, wrapper, definition, interpretInputValue, validateDomainValue, getInterpretationErrorFeedback } = createSetup()
		store.registerField('answer', definition)
		store.registerField('empty', definition)
		store.setFieldInputValue('answer', '-3')
		const { result } = renderHook(() => ({
			answer: useFieldDomainValue<number>('answer'),
			empty: useFieldDomainValue<number>('empty'),
			values: useFormDomainValues<{ answer: number, empty: number }>(),
		}), { wrapper })

		expect(result.current).toEqual({ answer: -3, empty: undefined, values: { answer: -3 } })
		expect(interpretInputValue).toHaveBeenCalledTimes(2)
		expect(validateDomainValue).not.toHaveBeenCalled()
		expect(getInterpretationErrorFeedback).not.toHaveBeenCalled()
		expect(store.getSnapshot().validationStates.answer.status).toBe('unvalidated')

		const values = result.current.values
		act(() => store.setFieldInputState('answer', { text: '-3', cursor: 1 }))
		expect(result.current.values).toBe(values)
		expect(interpretInputValue).toHaveBeenCalledTimes(2)

		act(() => store.setFieldInputValue('answer', '4'))
		expect(result.current).toEqual({ answer: 4, empty: undefined, values: { answer: 4 } })
		expect(interpretInputValue).toHaveBeenCalledTimes(3)

		await act(async () => { await store.validateForm() })
		expect(interpretInputValue).toHaveBeenCalledTimes(3)
		expect(validateDomainValue).toHaveBeenCalledTimes(1)
		expect(store.getSnapshot().validationStates.empty).toMatchObject({ status: 'invalid', feedback: 'Enter a number.' })
	})

	it('preserves interpretations when validation is invalidated and omits unregistered fields', async () => {
		const { store, wrapper, definition, interpretInputValue, validateDomainValue } = createSetup()
		const { result } = renderHook(() => ({ answer: useFieldDomainValue<number>('answer'), values: useFormDomainValues() }), { wrapper })
		expect(result.current).toEqual({ answer: undefined, values: {} })

		let unregister = () => {}
		act(() => {
			unregister = store.registerField('answer', { ...definition, retainOnUnmount: true })
			store.setFieldInputValue('answer', '3')
		})
		expect(result.current).toEqual({ answer: 3, values: { answer: 3 } })

		const values = result.current.values
		await act(async () => { await store.validateForm() })
		expect(store.getSnapshot().validationStates.answer.status).toBe('valid')
		act(() => store.invalidateFormValidation())
		expect(store.getSnapshot().validationStates.answer.status).toBe('unvalidated')
		expect(result.current.answer).toBe(3)
		expect(result.current.values).toBe(values)
		expect(store.getFieldDomainValue('answer')).toBe(3)
		expect(store.getFormDomainValues()).toEqual({ answer: 3 })
		await act(async () => { await store.validateForm() })
		expect(interpretInputValue).toHaveBeenCalledTimes(1)
		expect(validateDomainValue).toHaveBeenCalledTimes(2)

		act(unregister)
		expect(result.current).toEqual({ answer: undefined, values: {} })
		expect(store.getFieldDomainValue('answer')).toBeUndefined()
	})
})
