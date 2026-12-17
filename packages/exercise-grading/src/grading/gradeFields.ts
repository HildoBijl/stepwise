import type { GradingResult } from '@step-wise/input-exercises'

import { getFieldValues } from './getFieldValues.ts'
import type { FieldGrader, GradingData } from './types.ts'

type FieldGraders<TSolution> = Partial<{ [Key in keyof TSolution & string]: FieldGrader<TSolution[Key]> }>

// Given grading data and several grading functions, set up a grading result.
export function gradeFields<TSolution extends Record<string, unknown>>(data: GradingData<TSolution>, graders: FieldGraders<NoInfer<TSolution>>): GradingResult {
	// Iterate over the graders, applying them one by one.
	const entries = (Object.keys(graders) as (keyof TSolution & string)[]).map(fieldId => {
		const grade = graders[fieldId]
		if (!grade) throw new TypeError(`Expected a grader for field "${fieldId}".`)
		const { answer, expected } = getFieldValues(data, fieldId)
		return [fieldId, grade(answer, expected)] as const
	})

	// Merge the field reports into a grading result.
	const correct = entries.every(([, field]) => field.correct)
	const report = Object.fromEntries(entries)
	return { correct, report }
}
