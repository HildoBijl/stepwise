import { type GradingResult, mergeInputExerciseReports } from '@step-wise/input-exercises'

// Compute the overall verdict from the entries that will be stored in the report.
export function combineGrades(...grades: readonly Pick<GradingResult, 'report'>[]): GradingResult {
	const report = mergeInputExerciseReports(...grades.map(grade => grade.report))
	const correct = Object.values(report).every(field => field.correct)
	return { correct, report }
}
