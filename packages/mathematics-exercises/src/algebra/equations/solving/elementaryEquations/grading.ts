import { type Equation, Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { gradeEquation } from '@step-wise/mathematics-grading'

import { gradeSimplifiedAnswer } from '../grading.ts'

type Solution = { equation: Equation, isolated: Equation, ans: Expression, checkLeft: Expression, checkRight: Expression }
type DenominatorSolution = Solution & { moved: Equation }

// Check both substitutions, pointing out an imbalance when the submitted sides disagree.
function gradeCheck(data: GradingData<Solution>) {
	const { checkLeft, checkRight } = data.input
	const unbalanced = checkLeft instanceof Expression && checkRight instanceof Expression && !expressionComparisons.areEquivalent(checkLeft, checkRight)
	const gradeSide = (answer: Expression, expected: Expression) => {
		const report = gradeSimplifiedAnswer(answer, expected)
		if (!report.correct && unbalanced && !expressionComparisons.areEquivalent(answer, expected)) return { correct: false, note: { code: 'unbalancedEquation' } }
		return report
	}
	return gradeFields(data, { checkLeft: gradeSide, checkRight: gradeSide })
}

export function gradeNumerator(data: GradingData<Solution>, step: number) {
	if (step === 1) return gradeFields(data, { isolated: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: { compareSide: expressionComparisons.areEquivalent } }) })
	if (step === 3) return gradeCheck(data)
	return gradeFields(data, { ans: gradeSimplifiedAnswer })
}

export function gradeDenominator(data: GradingData<DenominatorSolution>, step: number) {
	if (step === 1) return gradeFields(data, { moved: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: { compareSide: expressionComparisons.areEquivalent } }) })
	return gradeNumerator(data, step - 1)
}
