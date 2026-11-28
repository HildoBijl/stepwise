import { type PropsWithChildren, createContext } from 'react'

import type { FormInputValues } from '@step-wise/form'

import type { GradingFeedbackSnapshot } from './types.ts'

type FeedbackContextValue = {
	snapshot?: GradingFeedbackSnapshot | undefined
	dependencyInputValues?: Readonly<FormInputValues>
}

type FeedbackProviderProps = PropsWithChildren<FeedbackContextValue>

export const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined)

export function FeedbackProvider({ snapshot, dependencyInputValues, children }: FeedbackProviderProps) {
	return <FeedbackContext value={{ snapshot, dependencyInputValues }}>{children}</FeedbackContext>
}
