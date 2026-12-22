import { hasOnlyKeys, isBoolean, isPlainObject } from '@step-wise/js-utils'
import { type GradingResult, isGradingReport } from '@step-wise/grading'

import type { GroupInputExerciseReport, InputExerciseReport } from '../report/index.ts'

import type { GradeInputResult } from './types.ts'

// Turn the result of a grading function into a verdict with a report, even when no fields were reported.
export function normalizeGradeInputResult(result: GradeInputResult): GradingResult {
	if (isBoolean(result)) return { correct: result, report: {} }
	if (!isPlainObject(result) || !hasOnlyKeys(result, ['correct', 'report']) || !isBoolean(result.correct)) throw new TypeError(`Invalid gradeInput result: expected a boolean or an object with a boolean "correct" property and an optional report.`)
	const { correct, report = {} } = result
	if (!isGradingReport(report)) throw new TypeError(`Invalid gradeInput report: expected field grading verdicts.`)
	return { correct, report }
}

// Turn a set of reports from individual users into a group report.
export function getGroupInputExerciseReport(userIds: readonly (string | undefined)[], reports: readonly (InputExerciseReport | undefined)[]): GroupInputExerciseReport | undefined {
	const report = Object.fromEntries(reports.flatMap((userReport, index) => {
		if (userReport === undefined) return []
		const userId = userIds[index]
		if (userId === undefined) throw new TypeError(`A userId is required when creating a group exercise report.`)
		return [[userId, userReport]]
	}))
	return Object.keys(report).length === 0 ? undefined : report
}
