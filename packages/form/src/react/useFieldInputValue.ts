import { useCallback, useSyncExternalStore } from 'react'

import type { FormFieldId, FormInputValue } from '../fields/index.ts'

import { useFormStore } from './context.tsx'

export function useFieldInputValue<TInputValue extends FormInputValue = FormInputValue>(fieldId: FormFieldId): TInputValue | undefined {
	const store = useFormStore()
	const getInputValue = useCallback(() => {
		const { inputValues } = store.getSnapshot()
		return Object.hasOwn(inputValues, fieldId) ? inputValues[fieldId] as TInputValue : undefined
	}, [store, fieldId])
	return useSyncExternalStore(store.subscribe, getInputValue, getInputValue)
}
