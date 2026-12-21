import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'

import type { GradingRequirement, MathematicsGradingOptions } from './types.ts'

// Return the first failed requirement, retaining any diagnostic data provided by the test.
function getFailedRequirement<TValue>(answer: TValue, expected: TValue, requirements?: readonly GradingRequirement<TValue>[]): GradingNote | undefined {
	for (const requirement of requirements ?? []) {
		const result = requirement.test(answer, expected)
		if (result === true) continue
		return result === false ? { code: requirement.code } : { code: requirement.code, data: result }
	}
}

// Grade a mathematics value by checking prerequisites, the comparison, requirements, and finally run advisories.
export function gradeMathematicsValue<TValue>(answer: TValue, expected: TValue, options: MathematicsGradingOptions<TValue>): FieldGradeReport {
	// Check the prerequisites.
	const prerequisiteIssue = getFailedRequirement(answer, expected, options.prerequisites)
	if (prerequisiteIssue) return { correct: false, note: prerequisiteIssue }

	// Run the comparison.
	if (!options.comparison(answer, expected)) {
		for (const diagnose of options.diagnostics || []) {
			const issue = diagnose(answer, expected)
			if (issue) return { correct: false, note: issue }
		}
		return { correct: false }
	}

	// Check the requirements.
	const issue = getFailedRequirement(answer, expected, options.requirements)
	if (issue) return { correct: false, note: issue }

	// The answer is correct. Check for advisories.
	const advisory = getFailedRequirement(answer, expected, options.advisories)
	return advisory ? { correct: true, note: advisory } : { correct: true }
}
