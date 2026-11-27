import { useMemo } from 'react'

import type { FormInputValues } from '../input/index.ts'
import type { FormDomainValues } from '../interpretation/index.ts'

import { useFormStore } from './context.tsx'
import { useFormSnapshot } from './useFormSnapshot.ts'

// Extract the domain values for the full form.
export function useFormDomainValues<TDomainValues extends FormDomainValues = FormDomainValues>(): Partial<TDomainValues> {
	const store = useFormStore<FormInputValues, TDomainValues>()
	const { inputValues } = useFormSnapshot()
	return useMemo(() => store.getFormDomainValues(inputValues), [store, inputValues])
}
