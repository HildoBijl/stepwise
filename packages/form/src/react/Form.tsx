import { type ComponentPropsWithoutRef, type PropsWithChildren, type SubmitEvent, useEffect, useRef, useState } from 'react'

import { deepEqual } from '@step-wise/js-utils'
import { useLatestRef } from '@step-wise/react-utils'

import type { FormSectionId } from '../fields/index.ts'
import type { FormInputValues, InitialInputUpdatePolicy } from '../input/index.ts'
import type { FormDomainValues } from '../interpretation/index.ts'
import type { FormSubmitHandler } from '../submission/index.ts'
import { type FormStoreOptions, createFormStore } from '../store/index.ts'

import { FormProvider } from './context.tsx'

export type FormProps<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
	TResult = void,
> = PropsWithChildren<Omit<ComponentPropsWithoutRef<'form'>, 'children' | 'onSubmit'> & Pick<FormStoreOptions<TInputValues, TDomainValues, TResult>, 'interpretInputValue'> & {
	initialInputValues?: TInputValues
	initialInputUpdatePolicy?: InitialInputUpdatePolicy
	submissionSections?: readonly FormSectionId[]
	readOnly?: boolean
	displayOnly?: boolean
	onSubmit: FormSubmitHandler<TInputValues, TDomainValues, TResult>
}>

// The main form component that provides the form store context and handles form submission.
export function Form<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
	TResult = void,
>({
	initialInputValues,
	initialInputUpdatePolicy = 'untouched',
	submissionSections,
	readOnly = false,
	displayOnly = false,
	interpretInputValue,
	onSubmit,
	children,
	...formProps
}: FormProps<TInputValues, TDomainValues, TResult>) {
	// Keep the callbacks up to date for the stable store.
	const interpretInputValueRef = useLatestRef(interpretInputValue)
	const onSubmitRef = useLatestRef(onSubmit)

	// Create the form store and manage its lifecycle.
	const [store] = useState(() => createFormStore<TInputValues, TDomainValues, TResult>({
		initialInputValues,
		interpretInputValue: inputValue => interpretInputValueRef.current(inputValue),
		onSubmit: submission => onSubmitRef.current(submission),
	}))
	const previousInitialInputValuesRef = useRef(initialInputValues)
	const previousInterpretInputValueRef = useRef(interpretInputValue)

	// Update the form store when the initial input values change.
	useEffect(() => {
		if (deepEqual(previousInitialInputValuesRef.current, initialInputValues)) return
		previousInitialInputValuesRef.current = initialInputValues
		store.updateInitialInputValues(initialInputValues ?? {}, initialInputUpdatePolicy)
	}, [store, initialInputValues, initialInputUpdatePolicy])

	// Invalidate validation results when the interpreter callback changes.
	useEffect(() => {
		if (Object.is(previousInterpretInputValueRef.current, interpretInputValue)) return
		previousInterpretInputValueRef.current = interpretInputValue
		store.invalidateFormValidation()
	}, [store, interpretInputValue])

	// Handle form submission by preventing the default behavior and calling the store's submit method.
	const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
		event.preventDefault()
		void store.submit({ sectionIds: submissionSections })
	}

	// Render the form provider and the form element, passing along the form props and handling submission.
	return <FormProvider store={store} readOnly={readOnly} displayOnly={displayOnly}>
		<form noValidate={submissionSections !== undefined} {...formProps} onSubmit={handleSubmit}>
			{children}
		</form>
	</FormProvider>
}
