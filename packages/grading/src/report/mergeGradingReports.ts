import type { FieldGradeReport, GradingReport } from './types.ts'

// Combine reports from checks in the same submission, where each key must be unique.
export function mergeGradingReports<TField extends FieldGradeReport>(...reports: readonly GradingReport<TField>[]): GradingReport<TField> {
	const fields = new Map<string, TField>()
	for (const report of reports) {
		for (const [fieldId, field] of Object.entries(report)) {
			if (fields.has(fieldId)) throw new Error(`Duplicate grading report key "${fieldId}".`)
			fields.set(fieldId, field)
		}
	}
	return Object.fromEntries(fields)
}
