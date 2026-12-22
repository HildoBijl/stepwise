import { isPlainObject } from '@step-wise/js-utils'

import { isGradingNote, isGradingReport } from './guards.ts'
import type { FieldGradeReport } from './types.ts'

// From a report, extract the field entry.
export function readFieldGradeReport(report: unknown, fieldId: string): FieldGradeReport | undefined {
	// Make sure the field exists.
	if (!isPlainObject(report) || !Object.hasOwn(report, fieldId)) return
	const field = report[fieldId]
	if (!isPlainObject(field) || typeof field.correct !== 'boolean') return

	// Set up the field grade report with the right type.
	return {
		correct: field.correct,
		...(isGradingNote(field.note) && { note: field.note }),
		...(isGradingReport(field.subfields) && { subfields: field.subfields }),
	}
}
