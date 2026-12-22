import type { FieldGradeReport, GradingNote } from '@step-wise/grading'

import type { GradingRequirement, MathematicsGradingOptions } from './types.ts'

// Return the first failed requirement, retaining any diagnostic data provided by the test.
function getFailedRequirement<TValue>(answer: TValue, expected: TValue, requirements?: readonly GradingRequirement<TValue>[]): GradingNote | undefined {
	for (const requirement of requirements ?? []) {
		const result = requirement.test(answer, expected)
		if (result === true) continue
		return result === false ? { code: requirement.code } : { code: requirement.code, data: result }
	}
}

// Grade a mathematics value by checking prerequisites, the comparison, requirements, and finally the note checks.
export function gradeMathematicsValue<TValue>(answer: TValue, expected: TValue, options: MathematicsGradingOptions<TValue>): FieldGradeReport {
	// Check the prerequisites.
	const prerequisiteNote = getFailedRequirement(answer, expected, options.prerequisites)
	if (prerequisiteNote) return { correct: false, note: prerequisiteNote }

	// Run the comparison.
	if (!options.comparison(answer, expected)) {
		for (const diagnose of options.diagnostics || []) {
			const note = diagnose(answer, expected)
			if (note) return { correct: false, note }
		}
		return { correct: false }
	}

	// Check the requirements.
	const note = getFailedRequirement(answer, expected, options.requirements)
	if (note) return { correct: false, note }

	// The answer is correct. Run the note checks.
	const successNote = getFailedRequirement(answer, expected, options.noteChecks)
	return successNote ? { correct: true, note: successNote } : { correct: true }
}
