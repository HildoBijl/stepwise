import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingDiagnostic, diagnoseExpression, expressionRequirements, gradeExpression } from '@step-wise/mathematics-grading'

// A fully simplified answer must have the expected structure. If the answer is equivalent, give feedback on any remaining simplifications.
export function gradeSimplifiedAnswer(answer: Expression, expected: Expression) {
	return gradeExpression(answer, expected, {
		comparison: expressionComparisons.areEqualExceptOrder,
		diagnostics: [(input, correct) => {
			if (expressionComparisons.areEquivalent(input, correct)) {
				for (const requirement of [expressionRequirements.noNestedFractions, expressionRequirements.mergedPowers, expressionRequirements.simplifiedFractionNumbers]) {
					if (!requirement.test(input)) return { code: requirement.code }
				}
			}
			return diagnoseExpression(input, correct)
		}],
	})
}

// When a submitted solution is incorrect, point out that it still contains the variable being solved for.
export function diagnoseRemainingVariable(variable: Expression): GradingDiagnostic<Expression> {
	const requirement = expressionRequirements.noVariable(variable)
	return answer => {
		const result = requirement.test(answer)
		if (result !== true) return { code: requirement.code, data: result }
	}
}
