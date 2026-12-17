import { isPlainObject } from '@step-wise/js-utils'

import { isGradingNote } from './guards.ts'
import type { FieldGradeReport } from './types.ts'

// From a report, extract the field entry.
export function readFieldGradeReport(report: unknown, fieldId: string): FieldGradeReport | undefined {
	// Make sure the field exists.
	if (!isPlainObject(report) || !Object.hasOwn(report, fieldId)) return
	const field = report[fieldId]
	if (!isPlainObject(field)) return

	// Set up the field grade report with the right type.
	if (field.correct === true) return { correct: true, ...(isGradingNote(field.advisory) && { advisory: field.advisory }) }
	if (field.correct === false) return { correct: false, ...(isGradingNote(field.issue) && { issue: field.issue }) }
}
