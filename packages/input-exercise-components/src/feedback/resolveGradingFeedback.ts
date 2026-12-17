import { getIntegerFeedbackMessage } from '@step-wise/basic-inputs/feedback'
import type { GradingFeedbackSnapshot } from '@step-wise/input-components'
import { type InputExerciseReport, readFieldGradeReport } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

import { getCorrectnessFeedback } from './correctnessFeedback.tsx'

// For all fields, try to determine feedback based on the given grading report.
export function resolveGradingFeedback(
	inputValues: InputValueMap,
	report: InputExerciseReport | undefined,
	customFeedback?: GradingFeedbackSnapshot['feedback'],
): GradingFeedbackSnapshot {
	const feedback = { ...customFeedback }

	// Iterate over all input fields.
	for (const [fieldId, inputValue] of Object.entries(inputValues)) {
		// Get the field's report, either from the report or from custom feedback that's given.
		const fieldReport = readFieldGradeReport(report, fieldId)
		const custom = feedback[fieldId]
		const verdict = fieldReport?.correct ?? custom?.correct
		if (verdict === undefined) continue

		// Based on the field's report, set up a message.
		const defaultMessage = fieldReport && inputValue.type === 'Integer' ? getIntegerFeedbackMessage(fieldReport) : undefined
		const message = custom && Object.hasOwn(custom, 'message') ? custom.message : defaultMessage ?? getCorrectnessFeedback(verdict)
		feedback[fieldId] = { ...custom, correct: verdict, message }
	}
	
	// Return the full result.
	return { inputValues, feedback }
}
