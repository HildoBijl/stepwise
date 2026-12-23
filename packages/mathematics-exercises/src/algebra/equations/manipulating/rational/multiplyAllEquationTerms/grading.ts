import { type Equation, type Expression, equationSideNames, expressionComparisons } from '@step-wise/cas'
import { type GradingData, type GradingNote, gradeFields } from '@step-wise/grading'
import { type GradingDiagnostic, diagnoseEquation, equationRequirements as requirements, gradeEquation } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { equation: Equation, factor: Expression, form: Equation, expanded: Equation, ans: Equation }

// On an incorrect first step, first check whether the factor is applied properly, and then whether each original sum was copied properly.
function diagnoseForm(original: Equation, factor: Expression, division: boolean): GradingDiagnostic<Equation> {
	return (answer, expected): GradingNote => {
		for (const side of equationSideNames) {
			if (!original[side].isSum()) continue
			const input = answer[side].flatten()
			if (division) {
				if (!input.isFractionLike() || !areEqualExceptOrder(input.denominator, factor)) return { code: 'incorrectForm', data: { side, division } }
				if (!areEqualExceptOrder(input.numerator, original[side])) return { code: 'incorrectCopy', data: { side } }
			} else {
				const product = input.stripSigns()
				const multiplier = factor.stripSigns().flatten()
				const factors = multiplier.isProduct() ? multiplier.factors : [multiplier]
				if (!product.isProduct() || !factors.every(part => product.factors.some(inputFactor => areEqualExceptOrder(part, inputFactor.stripSigns())))) return { code: 'incorrectForm', data: { side, division } }
				if (!product.factors.some(part => areEqualExceptOrder(part, original[side]))) return { code: 'incorrectCopy', data: { side } }
			}
		}
		return diagnoseEquation(answer, expected)
	}
}

function gradeInput(data: GradingData<Solution>, step: number, division: boolean) {
	const { equation: original, factor } = data.solution!
	switch (step) {
		case 1: return gradeFields(data, { form: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: areEquivalent }, diagnostics: [diagnoseForm(original, factor, division)] }) })
		case 2: return gradeFields(data, { expanded: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: areEquivalent }, requirements: [division ? requirements.noSumsInNumerators : requirements.noUnexpandedBrackets] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: areEqualExceptOrder }, diagnostics: [diagnoseEquation] }) })
	}
}

export function gradeMultiplication(data: GradingData<Solution>, step: number) {
	return gradeInput(data, step, false)
}

export function gradeDivision(data: GradingData<Solution>, step: number) {
	return gradeInput(data, step, true)
}
