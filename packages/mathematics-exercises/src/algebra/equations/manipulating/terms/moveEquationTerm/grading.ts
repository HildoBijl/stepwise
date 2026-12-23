import { type Equation, equationComparisons, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { diagnoseEquation, gradeEquation } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { equation: Equation, bothSidesChanged: Equation, ans: Equation, ansWithWrongSignUsed: Equation }

export function gradeSingleTerm(data: GradingData<Solution & { termIsLeft: boolean }>, step: number) {
	const { equation: original, bothSidesChanged, termIsLeft, ansWithWrongSignUsed } = data.solution!
	if (step === 1) return gradeFields(data, { bothSidesChanged: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: areEquivalent } }) })
	return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, {
		original,
		comparison: { compareSide: areEqualExceptOrder },
		diagnostics: [(input, correct) => {
			const side = termIsLeft ? 'left' : 'right'
			if (areEqualExceptOrder(input[side].removeTrivial(), bothSidesChanged[side].removeTrivial())) return { code: 'termsNotCanceled' }
			if (equationComparisons.areEqualExceptOrder(input, ansWithWrongSignUsed)) return { code: 'wrongSignUsed' }
			return diagnoseEquation(input, correct)
		}],
	}) })
}

export function gradeAllTerms(data: GradingData<Solution & { toLeft: boolean }>, step: number) {
	const { equation: original, toLeft, ansWithWrongSignUsed } = data.solution!
	if (step === 1) return gradeFields(data, { bothSidesChanged: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: areEquivalent } }) })
	return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, {
		original,
		comparison: { compareSide: areEqualExceptOrder, allowSideSwitch: false },
		diagnostics: [(input, correct) => {
			const side = toLeft ? 'right' : 'left'
			if (!areEqualExceptOrder(input[side].removeTrivial(), correct[side].removeTrivial())) return { code: 'termsLeft' }
			if (equationComparisons.areEqualExceptOrder(input, ansWithWrongSignUsed)) return { code: 'wrongSignUsed' }
			return diagnoseEquation(input, correct, false)
		}],
	}) })
}
