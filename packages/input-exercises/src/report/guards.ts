import { isPlainDataObject, isPlainObject } from '@step-wise/js-utils'

import type { GradingNote, InputExerciseReport } from './types.ts'

// Verify that a given value is a grading note.
export function isGradingNote(value: unknown): value is GradingNote {
	return isPlainObject(value) && typeof value.code === 'string' && (value.data === undefined || isPlainDataObject(value.data))
}

// Verify that a given value is a grading report.
export function isGradingReport(value: unknown): value is InputExerciseReport {
	if (!isPlainDataObject(value)) return false
	return Object.values(value).every(field => {
		if (!isPlainObject(field)) return false
		if (field.subfields !== undefined && !isGradingReport(field.subfields)) return false
		if (field.correct === true) return field.issue === undefined && (field.advisory === undefined || isGradingNote(field.advisory))
		if (field.correct === false) return field.advisory === undefined && (field.issue === undefined || isGradingNote(field.issue))
		return false
	})
}
