import { useMemo } from 'react'

import type { FormFieldId } from '../fields/index.ts'

import { useFormStore } from './context.tsx'
import { useFieldInputValue } from './useFieldInputValue.ts'

// Extract the domain value for a specific input field.
export function useFieldDomainValue<TDomainValue = unknown>(fieldId: FormFieldId): TDomainValue | undefined {
	const store = useFormStore()
	const inputValue = useFieldInputValue(fieldId)
	return useMemo(() => inputValue === undefined ? undefined : store.getFieldDomainValue(fieldId, inputValue) as TDomainValue | undefined, [store, fieldId, inputValue])
}
