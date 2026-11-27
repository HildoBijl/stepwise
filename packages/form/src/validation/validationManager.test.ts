import { describe, expect, it, vi } from 'vitest'

import { type FieldValidationResult, type FormFieldDefinition, createFieldRegistry } from '../fields/index.ts'
import { createInputManager } from '../input/index.ts'
import { type InterpretInputValue, createInterpretationManager } from '../interpretation/index.ts'

import { createValidationManager } from './validationManager.ts'

type TestInputValue = { type: 'Test', value: string }
type TestInputState = { value: string, cursor?: number }

function createDefinition(options: Partial<FormFieldDefinition<TestInputState, TestInputValue, number>> = {}): FormFieldDefinition<TestInputState, TestInputValue, number> {
	return {
		defaultInputValue: { type: 'Test', value: '1' },
		normalizeInput: state => ({ type: 'Test', value: state.value }),
		hydrateInput: value => ({ value: value.value }),
		getInterpretationErrorFeedback: error => error instanceof Error ? error.message : 'Invalid input.',
		...options,
	}
}

function createSetup({
	definition = createDefinition(),
	onValidationChange,
	interpretInputValue = vi.fn(inputValue => {
		const value = Number((inputValue as TestInputValue).value)
		if (Number.isNaN(value)) throw new Error('Enter a number.')
		return value
	}),
}: {
	definition?: FormFieldDefinition<TestInputState, TestInputValue, number>
	onValidationChange?: () => void
	interpretInputValue?: InterpretInputValue
} = {}) {
	const registry = createFieldRegistry()
	registry.registerField('answer', definition, 'main')
	const inputManager = createInputManager({ registry })
	const interpretationManager = createInterpretationManager(registry, interpretInputValue)
	const validationManager = createValidationManager({ registry, inputManager, interpretationManager, onValidationChange })
	return { registry, inputManager, validationManager, interpretInputValue }
}

describe('validation manager', () => {
	it('uses the default debounce and notifies consumers when queued checks run', async () => {
		vi.useFakeTimers()
		try {
			const onValidationChange = vi.fn()
			const { inputManager, validationManager } = createSetup({
				definition: createDefinition({ liveValidation: true }),
				onValidationChange,
			})

			inputManager.setFieldInputValue('answer', { type: 'Test', value: '2' })
			validationManager.handleInputValueChange('answer')
			expect(validationManager.getFieldValidationState('answer').status).toBe('validating')
			expect(onValidationChange).not.toHaveBeenCalled()
			await vi.advanceTimersByTimeAsync(249)
			expect(onValidationChange).not.toHaveBeenCalled()
			await vi.advanceTimersByTimeAsync(1)
			expect(validationManager.getFieldValidationState('answer').status).toBe('valid')
			expect(onValidationChange).toHaveBeenCalledTimes(2)

			inputManager.setFieldInputValue('answer', { type: 'Test', value: '3' })
			validationManager.handleInputValueChange('answer')
			validationManager.invalidateAll()
			await vi.runAllTimersAsync()
			expect(validationManager.getFieldValidationState('answer').status).toBe('unvalidated')
			expect(onValidationChange).toHaveBeenCalledTimes(2)
		} finally {
			vi.useRealTimers()
		}
	})

	it('interprets and validates fields while caching results for unchanged InputValues', async () => {
		const validateDomainValue = vi.fn((): FieldValidationResult => ({ valid: true, report: 'accepted' }))
		const { inputManager, validationManager, interpretInputValue } = createSetup({
			definition: createDefinition({ validateDomainValue }),
		})

		expect(await validationManager.validateField('answer')).toMatchObject({ status: 'valid', report: 'accepted' })
		inputManager.setFieldInputState('answer', { value: '1', cursor: 1 })
		expect(await validationManager.validateField('answer')).toMatchObject({ status: 'valid', report: 'accepted' })
		expect(interpretInputValue).toHaveBeenCalledExactlyOnceWith({ type: 'Test', value: '1' })
		expect(validateDomainValue).toHaveBeenCalledTimes(1)
	})

	it('turns interpretation errors into field feedback without running domain validation', async () => {
		const validateDomainValue = vi.fn((): FieldValidationResult => ({ valid: true }))
		const { inputManager, validationManager } = createSetup({
			definition: createDefinition({ validateDomainValue }),
		})
		inputManager.setFieldInputValue('answer', { type: 'Test', value: 'not-a-number' })

		expect(await validationManager.validateField('answer')).toEqual({
			status: 'invalid',
			inputValue: { type: 'Test', value: 'not-a-number' },
			feedback: 'Enter a number.',
		})
		expect(validateDomainValue).not.toHaveBeenCalled()
	})

	it('returns semantic validation feedback and interpreted DomainValues for invalid forms', async () => {
		const { inputManager, validationManager } = createSetup({
			definition: createDefinition({
				validateDomainValue: ({ domainValue }) => domainValue > 0
					? { valid: true }
					: { valid: false, feedback: 'Use a positive number.' },
			}),
		})
		inputManager.setFieldInputValue('answer', { type: 'Test', value: '-1' })

		const result = await validationManager.validateForm()
		expect(result).toEqual({
			valid: false,
			invalidFieldIds: ['answer'],
			inputValues: { answer: { type: 'Test', value: '-1' } },
			domainValues: { answer: -1 },
		})
		expect(validationManager.getFieldValidationState('answer')).toMatchObject({
			status: 'invalid',
			feedback: 'Use a positive number.',
		})
	})

	it('validates only fields registered in the requested section', async () => {
		const { registry, inputManager, validationManager } = createSetup()
		registry.registerField('outside', createDefinition(), 'other')
		inputManager.setFieldInputValue('outside', { type: 'Test', value: 'not-a-number' })

		expect(await validationManager.validateSection('main')).toMatchObject({
			valid: true,
			inputValues: { answer: { type: 'Test', value: '1' } },
			domainValues: { answer: 1 },
		})
		expect(await validationManager.validateForm()).toMatchObject({ valid: false, invalidFieldIds: ['outside'] })
	})

	it.each(['field', 'section'] as const)('gives %s validators all active values without validating the other fields', async scope => {
		const validateDomainValue = vi.fn((): FieldValidationResult => ({ valid: true }))
		const validateOtherField = vi.fn((): FieldValidationResult => ({ valid: true }))
		const { registry, inputManager, validationManager } = createSetup({ definition: createDefinition({ validateDomainValue }) })
		registry.registerField('other', createDefinition({ validateDomainValue: validateOtherField }), 'other')
		registry.registerField('uninterpretable', createDefinition(), 'other')
		inputManager.setFieldInputValue('other', { type: 'Test', value: '2' })
		inputManager.setFieldInputValue('uninterpretable', { type: 'Test', value: '?' })

		if (scope === 'field') await validationManager.validateField('answer')
		else expect(await validationManager.validateSection('main')).toMatchObject({
			inputValues: { answer: { type: 'Test', value: '1' } },
			domainValues: { answer: 1 },
		})

		expect(validateDomainValue).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: {
				answer: { type: 'Test', value: '1' },
				other: { type: 'Test', value: '2' },
				uninterpretable: { type: 'Test', value: '?' },
			},
			domainValues: { answer: 1, other: 2 },
		}))
		expect(validateOtherField).not.toHaveBeenCalled()
		expect(validationManager.getFieldValidationState('uninterpretable')).toEqual({ status: 'unvalidated' })
	})

	it('excludes retained inactive fields from the validator context and form result', async () => {
		const validateDomainValue = vi.fn((): FieldValidationResult => ({ valid: true }))
		const { registry, inputManager, validationManager } = createSetup({ definition: createDefinition({ validateDomainValue }) })
		const unregister = registry.registerField('retained', createDefinition({ retainOnUnmount: true }))
		const retainedValue = { type: 'Test', value: '?' }
		inputManager.setFieldInputValue('retained', retainedValue)
		unregister()

		expect(inputManager.getFieldInputValue('retained')).toEqual(retainedValue)
		await expect(validationManager.validateField('retained')).rejects.toThrow('Cannot validate inactive form field "retained".')
		expect(await validationManager.validateForm()).toEqual({
			valid: true,
			inputValues: { answer: { type: 'Test', value: '1' } },
			domainValues: { answer: 1 },
			reports: {},
		})
		expect(validateDomainValue).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: { answer: { type: 'Test', value: '1' } },
			domainValues: { answer: 1 },
		}))
	})

	it('aborts and ignores asynchronous validation after invalidation', async () => {
		let resolveValidation!: (result: FieldValidationResult) => void
		let receivedSignal!: AbortSignal
		const { inputManager, validationManager } = createSetup({
			definition: createDefinition({
				validateDomainValue: ({ signal }) => {
					receivedSignal = signal
					return new Promise(resolve => { resolveValidation = resolve })
				},
			}),
		})

		const validation = validationManager.validateField('answer')
		expect(validationManager.getFieldValidationState('answer').status).toBe('validating')
		inputManager.setFieldInputValue('answer', { type: 'Test', value: '2' })
		validationManager.invalidateField('answer')
		expect(receivedSignal.aborted).toBe(true)
		resolveValidation({ valid: true })

		expect(await validation).toEqual({ status: 'unvalidated' })
		expect(validationManager.getFieldValidationState('answer')).toEqual({ status: 'unvalidated' })
	})
})
