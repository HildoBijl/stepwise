import type { InputValueMap } from '@step-wise/input-interpretation'
import { type FieldGradingFeedback, type GradingFeedbackSnapshot, getCorrectnessFeedback } from '@step-wise/input-components'
import { basicFeedbackTypes } from '@step-wise/basic-inputs'
import { type InputExerciseReport, readFieldGradeReport } from '@step-wise/input-exercises'

import type { FeedbackChecks, FeedbackOptions, FeedbackTypes, FieldFeedbackOptions } from './types.ts'
import { resolveSubfieldMessages } from './resolveSubfieldMessages.ts'
import { runFeedbackChecks } from './runFeedbackChecks.ts'

// For all fields, try to determine feedback based on the given grading report.
export function resolveGradingFeedback<TData>(
	inputValues: InputValueMap,
	report: InputExerciseReport | undefined,
	options?: FeedbackOptions<TData>,
	checkData?: TData,
): GradingFeedbackSnapshot {
	const feedback = new Map<string, FieldGradingFeedback>()
	const types: FeedbackTypes = { ...basicFeedbackTypes, ...options?.types }
	const fields = options?.fields

	// Iterate over all input fields.
	for (const [fieldId, inputValue] of Object.entries(inputValues)) {
		// Get the recorded grading verdict for the field.
		const fieldReport = readFieldGradeReport(report, fieldId)
		if (!fieldReport) continue

		// Try to determine a feedback message, first through feedback checks, type feedback, fallback checks, and finally general correctness checks.
		const field = fields && Object.hasOwn(fields, fieldId) ? fields[fieldId] : undefined
		const fieldOptions: FieldFeedbackOptions<TData> | undefined = isFeedbackCheckList(field) ? { checks: field } : field
		const typeFeedback = Object.hasOwn(types, inputValue.type) ? types[inputValue.type] : undefined
		const presentation = runFeedbackChecks(fieldOptions?.checks, checkData, fieldReport)
			?? typeFeedback?.(fieldReport)
			?? runFeedbackChecks(fieldOptions?.fallbackChecks, checkData, fieldReport)
			?? { message: getCorrectnessFeedback(fieldReport.correct) }
		feedback.set(fieldId, { ...resolveSubfieldMessages(presentation, fieldOptions, checkData, fieldReport), correct: fieldReport.correct })
	}

	// Return the full result.
	return { inputValues, feedback: Object.fromEntries(feedback) }
}

function isFeedbackCheckList<TData>(field: FeedbackChecks<TData> | FieldFeedbackOptions<TData> | undefined): field is FeedbackChecks<TData> {
	return Array.isArray(field)
}
