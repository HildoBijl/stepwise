import { type Equation, type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { diagnoseExpression, equationRequirements, expressionRequirements, gradeEquation, gradeExpression, onEquationSide } from '@step-wise/mathematics-grading'

import { diagnoseRemainingVariable } from '../../grading.ts'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { equation: Equation, variables: { x: Expression }, multiplied: Equation, ans: Expression }
type ExtraFractionSolution = Solution & { simplified: Equation }

function gradeBasic(data: GradingData<Solution>, step: number, allowNegatingBothSides = false) {
	const { equation: original, variables: { x } } = data.solution!
	if (step === 1) return gradeFields(data, { multiplied: (answer, expected) => gradeEquation(answer, expected, {
		original,
		comparison: { compareSide: areEquivalent, allowSideSwitch: false, allowNegatingBothSides },
		prerequisites: [equationRequirements.noFractions],
	}) })
	return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, {
		diagnostics: [diagnoseRemainingVariable(x), diagnoseExpression],
		requirements: [expressionRequirements.noNestedFractions],
	}) })
}

export function gradeBasicFractions(data: GradingData<Solution>, step: number) {
	return gradeBasic(data, step)
}

function gradeExtra(data: GradingData<ExtraFractionSolution>, step: number, allowNegatingBothSides: boolean) {
	if (step === 1) return gradeFields(data, { simplified: (answer, expected) => gradeEquation(answer, expected, {
		original: data.solution!.equation,
		comparison: { compareLeft: areEquivalent, compareRight: areEqualExceptOrder, allowSideSwitch: false },
		prerequisites: [{ code: 'rightSideChanged', test: (input, correct) => areEqualExceptOrder(input.right, correct.right) }, onEquationSide(expressionRequirements.noNestedFractions, 'left')],
	}) })
	return gradeBasic(data, step - 1, allowNegatingBothSides)
}

export function gradeExtraNumerator(data: GradingData<ExtraFractionSolution>, step: number) {
	return gradeExtra(data, step, true)
}

export function gradeExtraDenominator(data: GradingData<ExtraFractionSolution>, step: number) {
	return gradeExtra(data, step, false)
}
