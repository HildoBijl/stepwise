import { type PropsWithChildren, createContext, useContext } from 'react'

import type { FormDomainValues, FormFieldId, FormInputValues } from '@step-wise/form'

import type { GradingFeedbackSnapshot } from './types.ts'

type FeedbackContextValue = {
	snapshot?: GradingFeedbackSnapshot | undefined
	dependencyInputValues?: Readonly<FormInputValues>
	revealedSolution?: Readonly<FormDomainValues> | undefined
}

type FeedbackProviderProps = PropsWithChildren<FeedbackContextValue>

export const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined)

export function FeedbackProvider({ snapshot, dependencyInputValues, revealedSolution, children }: FeedbackProviderProps) {
	return <FeedbackContext value={{ snapshot, dependencyInputValues, revealedSolution }}>{children}</FeedbackContext>
}

// Read the solution that has been revealed for a field, independently of its graded input value.
export function useRevealedSolution(fieldId: FormFieldId): unknown {
	const solution = useContext(FeedbackContext)?.revealedSolution
	return solution && Object.hasOwn(solution, fieldId) ? solution[fieldId] : undefined
}
