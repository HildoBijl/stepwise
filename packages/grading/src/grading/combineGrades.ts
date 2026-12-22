import { type GradingResult, mergeGradingReports } from '../report/index.ts'

// Compute the overall verdict from the entries that will be stored in the report.
export function combineGrades(...grades: readonly Pick<GradingResult, 'report'>[]): GradingResult {
	const report = mergeGradingReports(...grades.map(grade => grade.report))
	const correct = Object.values(report).every(field => field.correct)
	return { correct, report }
}
