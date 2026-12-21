import type { ReactNode } from 'react'

import type { PlainDataObject } from '@step-wise/js-utils'
import type { FormFieldId, FormInputValue, FormInputValues } from '@step-wise/form'

// A single entry for grading feedback.
export type GradingFeedback = {
	readonly correct: boolean
	readonly message?: ReactNode
}

// Grading feedback for a single field. Fields may have subfields.
export type FieldGradingFeedback = Partial<GradingFeedback> & {
	readonly subfields?: Readonly<Partial<Record<string, GradingFeedback>>>
}

// Feedback messages can use the data accompanying a grading code.
export type FeedbackMessage = ReactNode | ((data: Readonly<PlainDataObject>) => ReactNode)
export type FeedbackPresentation = Pick<FieldGradingFeedback, 'message' | 'subfields'>

// Grading feedback for a full form.
export type GradingFeedbackSnapshot = {
	readonly inputValues: Readonly<FormInputValues>
	readonly feedback: Readonly<Partial<Record<FormFieldId, FieldGradingFeedback>>>
}

// For every field, when we read the feedback, we combine it with validation feedback.
export type FieldFeedback =
	| { readonly type: 'validation', readonly message?: ReactNode, readonly stale: boolean, readonly details?: unknown, readonly inputValue?: FormInputValue }
	| { readonly type: 'grading', readonly result: FieldGradingFeedback, readonly inputValue?: FormInputValue }
