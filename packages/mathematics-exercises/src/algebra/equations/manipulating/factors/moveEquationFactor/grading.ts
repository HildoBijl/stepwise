import { type Equation, type Expression, type EquationEqualityOptionsInput, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { equationRequirements as requirements, gradeEquation } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { equation: Equation, bothSidesChanged: Equation, ans: Equation, switchSides: boolean }

// Match the canceled form on the left of the base equation, while allowing equivalent expressions on the right. Respect any side switch made during generation.
function getAnswerComparison(switchSides: boolean): EquationEqualityOptionsInput {
	return { preprocessSide: (side: Expression) => side.cancel(), compareLeft: switchSides ? areEquivalent : areEqualExceptOrder, compareRight: switchSides ? areEqualExceptOrder : areEquivalent }
}

function gradeBothSidesChanged(data: GradingData<Solution>) {
	return gradeFields(data, { bothSidesChanged: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: { compareSide: areEquivalent } }) })
}

export function gradeBasicMultiplication(data: GradingData<Solution>, step: number) {
	if (step === 1) return gradeBothSidesChanged(data)
	return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: { compareSide: areEqualExceptOrder } }) })
}

export function gradeMovedFactor(data: GradingData<Solution>, step: number) {
	const { equation: original, switchSides } = data.solution!
	if (step === 1) return gradeBothSidesChanged(data)
	return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, { original, comparison: getAnswerComparison(switchSides), prerequisites: [requirements.noNestedFractions] }) })
}

export function gradeDivision(data: GradingData<Solution & { fractionFactorsCanceled: Equation }>, step: number) {
	const { equation: original, switchSides } = data.solution!
	if (step === 1) return gradeBothSidesChanged(data)
	if (step === 2) return gradeFields(data, { fractionFactorsCanceled: (answer, expected) => gradeEquation(answer, expected, { original, comparison: getAnswerComparison(switchSides) }) })
	return gradeMovedFactor(data, step)
}
