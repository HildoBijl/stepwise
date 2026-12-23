import type { PlainDataObject } from '@step-wise/js-utils'
import type { GradingNote } from '@step-wise/grading'

// A grading requirement is a check on the given answer, possibly comparing it with (the structure of) the expected answer.
export type RequirementResult = boolean | PlainDataObject
export type GradingRequirement<TValue, TCode extends string = string> = {
	readonly code: TCode
	readonly test: (answer: TValue, expected: TValue) => RequirementResult
}

// A comparison is a check whether or not the given answer is considered sufficiently equal to the expected answer.
export type GradingComparison<TValue> = (answer: TValue, expected: TValue) => boolean

// A diagnostic looks at an answer, as compared to the expected answer, and tries to figure out why they are equal. Is a small thing wrong that can be given feedback on? Diagnostics determine their own code.
export type GradingDiagnostic<TValue, TCode extends string = string> = (answer: TValue, expected: TValue) => GradingNote<TCode> | undefined

// When grading mathematics values, we can add prerequisites, requirements, note checks, diagnostics and an original-answer check.
export type MathematicsGradingOptions<TValue> = {
	comparison: GradingComparison<TValue>
	originalCheck?: GradingRequirement<TValue>
	prerequisites?: readonly GradingRequirement<TValue>[]
	requirements?: readonly GradingRequirement<TValue>[]
	noteChecks?: readonly GradingRequirement<TValue>[]
	diagnostics?: false | readonly GradingDiagnostic<TValue>[]
}

// Extract standard requirement codes, including checks that are returned by factories.
export type RequirementCode<T> = T extends { code: infer TCode extends string } ? TCode : T extends (...args: never[]) => { code: infer TCode extends string } ? TCode : never
