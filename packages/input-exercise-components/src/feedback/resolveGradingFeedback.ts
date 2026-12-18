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
	strictFeedback = false,
): GradingFeedbackSnapshot {
	const feedback = new Map<string, FieldGradingFeedback>()
	const types: FeedbackTypes = { ...basicFeedbackTypes, ...options?.types }
	const fields = options?.fields

	// Iterate over all input fields.
	for (const [fieldId, inputValue] of Object.entries(inputValues)) {
		// Get the recorded grading verdict for the field.
		const fieldReport = readFieldGradeReport(report, fieldId)
		if (!fieldReport) continue

		// Try to determine a feedback message, first through feedback checks, then type feedback, then fallback checks.
		const field = fields && Object.hasOwn(fields, fieldId) ? fields[fieldId] : undefined
		const fieldOptions: FieldFeedbackOptions<TData> | undefined = isFeedbackCheckList(field) ? { checks: field } : field
		const typeFeedback = Object.hasOwn(types, inputValue.type) ? types[inputValue.type] : undefined
		const presentation = runFeedbackChecks(fieldOptions?.checks, checkData, fieldReport)
			?? typeFeedback?.(fieldReport)
			?? runFeedbackChecks(fieldOptions?.fallbackChecks, checkData, fieldReport)

		// If there is a note (issue or advisory) that hasn't been handled, then there's an error. Throw on strict mode, save it on non-strict mode.
		const note = fieldReport.correct ? fieldReport.advisory : fieldReport.issue
		const checksUnavailable = checkData === undefined && Boolean(fieldOptions?.checks?.length || fieldOptions?.fallbackChecks?.length)
		if (strictFeedback && !presentation && note && !checksUnavailable) throw new Error(`Unhandled grading ${fieldReport.correct ? 'advisory' : 'issue'} "${note.code}" for field "${fieldId}" (input type "${inputValue.type}").`)

		// No feedback determined. Go for standard correct/incorrect feedback.
		const resolved = presentation ?? { message: getCorrectnessFeedback(fieldReport.correct) }
		feedback.set(fieldId, { ...resolveSubfieldMessages(resolved, fieldOptions, checkData, fieldReport), correct: fieldReport.correct })
	}

	// Return the full result.
	return { inputValues, feedback: Object.fromEntries(feedback) }
}

function isFeedbackCheckList<TData>(field: FeedbackChecks<TData> | FieldFeedbackOptions<TData> | undefined): field is FeedbackChecks<TData> {
	return Array.isArray(field)
}
