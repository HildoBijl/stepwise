import type { ReactNode } from 'react'

import type { FeedbackPresentation } from '@step-wise/input-components'
import type { FieldGradeReport } from '@step-wise/input-exercises'

import type { FieldFeedbackOptions, SubfieldFeedbackData, SubfieldFeedbackMessage } from './types.ts'

// Override the wording for reported options while retaining their standard verdicts and group feedback.
export function resolveSubfieldMessages<TData>(presentation: FeedbackPresentation, options: FieldFeedbackOptions<TData> | undefined, data: TData | undefined, fieldReport: FieldGradeReport): FeedbackPresentation {
	// Ignore this when no subfields are given.
	const reportedSubfields = fieldReport.subfields
	if (!reportedSubfields) return presentation

	// Retain the report's subfield verdicts when a custom check provides the overall message.
	const presentedSubfields: NonNullable<FeedbackPresentation['subfields']> = presentation.subfields ?? Object.fromEntries(Object.entries(reportedSubfields).map(([key, { correct }]) => [key, { correct }]))
	if (!options) return { ...presentation, subfields: presentedSubfields }

	// Iterate over the subfields to process their messages: pick a given message if one is provided for the field, and otherwise use the default one. Resolve any messages that are functions.
	const subfields = Object.fromEntries(Object.entries(presentedSubfields).map(([key, feedback]) => {
		const index = Number(key)
		if (!feedback || !Object.hasOwn(reportedSubfields, key) || !Number.isSafeInteger(index) || index < 0 || String(index) !== key) return [key, feedback]
		const checkData = data === undefined ? undefined : { ...data, fieldReport, index, optionCorrect: reportedSubfields[key].correct }
		const optionMessage = Object.hasOwn(options, index) ? resolveMessage(options[index], checkData) : undefined
		const message = optionMessage ?? resolveMessage(options.defaultMessage, checkData) ?? feedback.message
		return [key, { ...feedback, message }]
	}))

	// Add the subfield messages to the feedback.
	return { ...presentation, subfields }
}

function resolveMessage<TData>(message: SubfieldFeedbackMessage<TData> | undefined, data: SubfieldFeedbackData<TData> | undefined): ReactNode {
	const result = typeof message === 'function' ? (data === undefined ? undefined : message(data)) : message
	return typeof result === 'boolean' || result == null ? undefined : result
}
