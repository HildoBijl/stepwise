import type { FieldGradeReport } from '@step-wise/input-exercises'

// Grading functions are given this data: an input and solution object.
export type GradingData<TSolution extends Record<string, unknown>> = {
	input: Record<string, unknown>
	solution?: TSolution
}

// Based on a grading function per field, a report per field is generated.
export type FieldGrader<TValue> = (answer: TValue, expected: TValue) => FieldGradeReport
