import type { ReactNode } from 'react'

import type { FieldGradingFeedback } from '@step-wise/input-components'
import type { FieldGradeReport } from '@step-wise/input-exercises'

// Feedback types: functions that turn a report into a feedback message (or undefined if not relevant). Usually set up by input fields to check for flags raised by their grading functions.
export type FeedbackPresentation = Pick<FieldGradingFeedback, 'message' | 'subfields'>
export type FeedbackType = (report: FieldGradeReport) => FeedbackPresentation | undefined
export type FeedbackTypes = Readonly<Partial<Record<string, FeedbackType>>>

// Feedback check: a function that checks exercise input data to see if feedback ought to be given for it.
export type FeedbackCheckData<TData> = TData & { fieldReport: FieldGradeReport }
export type FeedbackCheck<TData> = (data: FeedbackCheckData<TData>) => ReactNode
export type FeedbackChecks<TData> = readonly FeedbackCheck<TData>[]

// An option-specific message can use the exercise data, original option index and its own verdict.
export type SubfieldFeedbackData<TData> = FeedbackCheckData<TData> & { index: number, optionCorrect: boolean }
export type SubfieldFeedbackMessage<TData> = ReactNode | ((data: SubfieldFeedbackData<TData>) => ReactNode)

// Feedback checks for an individual field. An array is shorthand for checks that run before type feedback.
export type FieldFeedbackOptions<TData> = {
	checks?: FeedbackChecks<TData>
	fallbackChecks?: FeedbackChecks<TData>
	readonly [index: number]: SubfieldFeedbackMessage<TData> | undefined
	defaultMessage?: SubfieldFeedbackMessage<TData>
}

// Full options given to input exercises to define feedback.
export type FeedbackOptions<TData> = {
	types?: FeedbackTypes
	fields?: Readonly<Partial<Record<string, FeedbackChecks<TData> | FieldFeedbackOptions<TData>>>>
}
