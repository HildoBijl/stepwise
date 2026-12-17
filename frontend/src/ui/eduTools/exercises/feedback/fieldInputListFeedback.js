import { readFieldGradeReport } from '@step-wise/input-exercises'

import { selectRandomCorrect, selectRandomIncorrect } from 'ui/inputs'

import { processParameterOptions } from './util'

// Display the verdicts recorded against the submitted fields by the unordered grader.
export function getFieldInputListFeedback(exerciseData, parameterOptions, generalOptions = {}) {
	const options = processParameterOptions(parameterOptions)
	const feedback = {}
	for (const [fieldId, fieldOptions] of Object.entries(options)) {
		const fieldReport = readFieldGradeReport(exerciseData.report, fieldId)
		if (!fieldReport) continue
		const { correct } = fieldReport
		const text = correct
			? fieldOptions.correct || generalOptions.correct || selectRandomCorrect()
			: fieldOptions.wrongValue || generalOptions.wrongValue || selectRandomIncorrect()
		feedback[fieldId] = { correct, text }
	}
	return feedback
}
