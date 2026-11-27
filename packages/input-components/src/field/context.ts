import { createContext, useContext } from 'react'

import type { InputFieldPresentation } from './types.ts'

export const InputFieldContext = createContext<InputFieldPresentation | undefined>(undefined)

// The context providing input field identification/presentation data to subcomponents.
export function useInputFieldContext(): InputFieldPresentation {
	const field = useContext(InputFieldContext)
	if (!field) throw new Error('useInputFieldContext must be used within an InputField.')
	return field
}
