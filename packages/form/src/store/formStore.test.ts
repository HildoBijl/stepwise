import { describe, expect, it, vi } from 'vitest'

import type { FieldValidationResult, FormFieldDefinition } from '../fields/index.ts'

import { createFormStore } from './formStore.ts'

type TestInputValue = { type: 'Test', value: string }
type TestInputState = { value: string, cursor?: number }
type InputValues = { answer: TestInputValue }
type DomainValues = { answer: number }

function createDefinition(options: Partial<FormFieldDefinition<TestInputState, TestInputValue, number, InputValues, DomainValues>> = {}): FormFieldDefinition<TestInputState, TestInputValue, number, InputValues, DomainValues> {
	return {
		defaultInputValue: { type: 'Test', value: '1' },
		normalizeInput: state => ({ type: 'Test', value: state.value }),
		hydrateInput: value => ({ value: value.value }),
		...options,
	}
}

function createStore(options: {
	initialInputValues?: InputValues
	onSubmit?: (submission: { domainValues: DomainValues }) => unknown
} = {}) {
	return createFormStore<InputValues, DomainValues, unknown>({
		initialInputValues: options.initialInputValues,
		interpretInputValue: inputValue => Number(inputValue.value),
		onSubmit: options.onSubmit ?? (() => undefined),
	})
}

describe('form store', () => {
	it('initializes registered fields and publishes stable snapshots', () => {
		const store = createStore({ initialInputValues: { answer: { type: 'Test', value: '3' } } })
		const listener = vi.fn()
		store.subscribe(listener)
		const emptySnapshot = store.getSnapshot()
		expect(store.getSnapshot()).toBe(emptySnapshot)

		const unregister = store.registerField('answer', createDefinition(), 'main')
		const registeredSnapshot = store.getSnapshot()
		expect(registeredSnapshot).not.toBe(emptySnapshot)
		expect(registeredSnapshot).toMatchObject({
			fieldIds: ['answer'],
			inputStates: { answer: { value: '3' } },
			inputValues: { answer: { type: 'Test', value: '3' } },
		})
		expect(store.getSnapshot()).toBe(registeredSnapshot)
		expect(store.getSectionFieldIds('main')).toEqual(['answer'])
		expect(store.getSectionFieldIds('other')).toEqual([])

		unregister()
		expect(store.getSnapshot().fieldIds).toEqual([])
		expect(store.getSectionFieldIds('main')).toEqual([])
		expect(listener).toHaveBeenCalledTimes(2)
	})

	it('restores the latest result when editing returns to its validated InputValue', async () => {
		const validateDomainValue = vi.fn((): FieldValidationResult => ({ valid: false, feedback: 'Try again.' }))
		const store = createStore()
		store.registerField('answer', createDefinition({ validateDomainValue }))
		await store.validateField('answer')
		expect(store.getSnapshot().validationStates.answer).toMatchObject({ status: 'invalid', feedback: 'Try again.' })

		store.setFieldInputState('answer', { value: '1', cursor: 2 })
		expect(store.getSnapshot().validationStates.answer).toMatchObject({ status: 'invalid' })
		store.setFieldInputState('answer', { value: '2', cursor: 2 })
		expect(store.getSnapshot().validationStates.answer).toEqual({ status: 'unvalidated' })
		store.setFieldInputState('answer', { value: '1' })
		expect(store.getSnapshot().validationStates.answer).toMatchObject({ status: 'invalid', feedback: 'Try again.' })
		expect(validateDomainValue).toHaveBeenCalledTimes(1)
	})

	it('remounts retained fields with new editor callbacks and validates them using the new definition', async () => {
		const store = createStore()
		const unregister = store.registerField('answer', createDefinition({
			retainOnUnmount: true,
			validateDomainValue: () => ({ valid: false, feedback: 'Old validation.' }),
		}))
		store.setFieldInputState('answer', { value: '7', cursor: 1 })
		await store.validateField('answer')
		unregister()
		expect(store.getSnapshot().fieldIds).toEqual([])

		store.registerField('answer', createDefinition({
			retainOnUnmount: true,
			hydrateInput: value => ({ value: value.value, cursor: 0 }),
			validateDomainValue: () => ({ valid: true }),
		}))
		expect(store.getSnapshot()).toMatchObject({
			inputValues: { answer: { type: 'Test', value: '7' } },
			inputStates: { answer: { value: '7', cursor: 0 } },
			validationStates: { answer: { status: 'unvalidated' } },
		})
		expect(await store.validateField('answer')).toMatchObject({ status: 'valid' })
	})

	it('debounces live checks, exposes stale feedback and ignores a late result after the value changes', async () => {
		vi.useFakeTimers()
		try {
			let finish!: (result: FieldValidationResult) => void
			let runningSignal!: AbortSignal
			const validateDomainValue = vi.fn(({ domainValue, signal }: { domainValue: number, signal: AbortSignal }): FieldValidationResult | Promise<FieldValidationResult> => {
				if (domainValue === 1) return { valid: false, feedback: 'Use a larger number.' }
				runningSignal = signal
				return new Promise(resolve => { finish = resolve })
			})
			const store = createStore()
			store.registerField('answer', createDefinition({
				liveValidation: 50,
				isInputValueEmpty: value => value.value === '',
				validateDomainValue,
			}))
			await store.validateField('answer')
			store.setFieldInputState('answer', { value: '2' })
			store.setFieldInputState('answer', { value: '3' })
			expect(store.getSnapshot().validationStates.answer).toMatchObject({
				status: 'validating', previousInvalid: { feedback: 'Use a larger number.' },
			})
			await vi.advanceTimersByTimeAsync(49)
			expect(validateDomainValue).toHaveBeenCalledTimes(1)
			await vi.advanceTimersByTimeAsync(1)
			expect(validateDomainValue).toHaveBeenLastCalledWith(expect.objectContaining({ domainValue: 3 }))

			store.setFieldInputState('answer', { value: '' })
			expect(runningSignal.aborted).toBe(true)
			finish({ valid: true })
			await vi.advanceTimersByTimeAsync(50)
			expect(store.getSnapshot().validationStates.answer).toEqual({ status: 'unvalidated' })
			expect(validateDomainValue).toHaveBeenCalledTimes(2)
			store.setFieldInputState('answer', { value: '1' })
			expect(store.getSnapshot().validationStates.answer).toMatchObject({ status: 'invalid', feedback: 'Use a larger number.' })
		} finally {
			vi.useRealTimers()
		}
	})

	it.each([
		{ liveValidation: true, delay: 250 },
		{ liveValidation: 0, delay: 0 },
	])('runs liveValidation $liveValidation after $delay ms and keeps stale feedback while queued', async ({ liveValidation, delay }) => {
		vi.useFakeTimers()
		try {
			const validateDomainValue = vi.fn(({ domainValue }: { domainValue: number }): FieldValidationResult => domainValue === 1
				? { valid: false, feedback: 'Use a larger number.' }
				: { valid: true })
			const store = createStore()
			store.registerField('answer', createDefinition({ liveValidation, validateDomainValue }))
			await store.validateField('answer')
			store.setFieldInputState('answer', { value: '2' })
			expect(store.getSnapshot().validationStates.answer).toMatchObject({
				status: 'validating', previousInvalid: { feedback: 'Use a larger number.' },
			})
			if (delay > 0) await vi.advanceTimersByTimeAsync(delay - 1)
			expect(validateDomainValue).toHaveBeenCalledTimes(1)
			await vi.advanceTimersByTimeAsync(delay > 0 ? 1 : 0)
			expect(validateDomainValue).toHaveBeenLastCalledWith(expect.objectContaining({ domainValue: 2 }))
			expect(store.getSnapshot().validationStates.answer).toMatchObject({ status: 'valid' })
		} finally {
			vi.useRealTimers()
		}
	})

	it('skips the live debounce on submit and waits for the current check', async () => {
		vi.useFakeTimers()
		try {
			let finish!: (result: FieldValidationResult) => void
			const validateDomainValue = vi.fn(() => new Promise<FieldValidationResult>(resolve => { finish = resolve }))
			const onSubmit = vi.fn()
			const store = createStore({ onSubmit })
			store.registerField('answer', createDefinition({ liveValidation: true, validateDomainValue }))
			store.setFieldInputState('answer', { value: '3' })
			const submit = store.submit()
			expect(validateDomainValue).toHaveBeenCalledTimes(1)
			expect(onSubmit).not.toHaveBeenCalled()
			finish({ valid: true })
			await expect(submit).resolves.toMatchObject({ submitted: true })
			await vi.runAllTimersAsync()
			expect(validateDomainValue).toHaveBeenCalledTimes(1)
			expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ domainValues: { answer: 3 } }))
		} finally {
			vi.useRealTimers()
		}
	})

	it('publishes validating and completed states for asynchronous validation', async () => {
		let resolveValidation!: (result: FieldValidationResult) => void
		const store = createStore()
		store.registerField('answer', createDefinition({
			validateDomainValue: () => new Promise(resolve => { resolveValidation = resolve }),
		}))

		const validation = store.validateField('answer')
		expect(store.getSnapshot().validationStates.answer?.status).toBe('validating')
		resolveValidation({ valid: true })
		await validation
		expect(store.getSnapshot().validationStates.answer?.status).toBe('valid')
	})

	it('publishes submission state and rejects concurrent submissions', async () => {
		let resolveSubmission!: (result: string) => void
		const store = createStore({
			onSubmit: () => new Promise(resolve => { resolveSubmission = resolve }),
		})
		store.registerField('answer', createDefinition())

		const firstSubmission = store.submit()
		expect(store.getSnapshot().isSubmitting).toBe(true)
		await expect(store.submit()).resolves.toEqual({ submitted: false, reason: 'already-submitting' })
		await Promise.resolve()
		resolveSubmission('saved')
		await expect(firstSubmission).resolves.toMatchObject({ submitted: true, result: 'saved' })
		expect(store.getSnapshot().isSubmitting).toBe(false)
	})

	it('submits only active fields from the selected sections, with full form validation context', async () => {
		const onSubmit = vi.fn()
		const store = createStore({ onSubmit })
		const previousValidator = vi.fn((): FieldValidationResult => ({ valid: false, feedback: 'Previous answer' }))
		const selectedValidator = vi.fn((): FieldValidationResult => ({ valid: true, report: 'checked' }))
		store.registerField('previous', createDefinition({ validateDomainValue: previousValidator }), 'step1')
		const selectedDefinition = createDefinition({ validateDomainValue: selectedValidator })
		store.registerField('answer', selectedDefinition, 'step2-substep1')
		store.registerField('answer', selectedDefinition, 'step2-substep3')
		store.registerField('other', selectedDefinition, 'step2-substep3')
		store.registerField('inactive', createDefinition({ retainOnUnmount: true }), 'step2-substep1')()
		store.setFieldInputState('answer', { value: '2' })
		store.setFieldInputState('other', { value: '3' })

		const submission = { inputValues: { answer: { type: 'Test', value: '2' }, other: { type: 'Test', value: '3' } }, domainValues: { answer: 2, other: 3 }, validationReports: { answer: 'checked', other: 'checked' } }
		await expect(store.submit({ sectionIds: ['step2-substep1', 'step2-substep3', 'step2-substep1'] })).resolves.toMatchObject({ submitted: true, submission })
		expect(onSubmit).toHaveBeenCalledExactlyOnceWith(submission)
		expect(previousValidator).not.toHaveBeenCalled()
		expect(selectedValidator).toHaveBeenCalledTimes(2)
		expect(selectedValidator).toHaveBeenCalledWith(expect.objectContaining({ fieldId: 'answer', domainValues: { previous: 1, answer: 2, other: 3 } }))

		await expect(store.submit()).resolves.toMatchObject({ submitted: false, reason: 'invalid', validation: { invalidFieldIds: ['previous'] } })
		expect(previousValidator).toHaveBeenCalledOnce()
		expect(onSubmit).toHaveBeenCalledOnce()
	})
})
