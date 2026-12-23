import { type Equation, type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { equationRequirements as requirements, gradeEquation } from '@step-wise/mathematics-grading'

const { areExactlyEqual, areConstantMultiples } = expressionComparisons
type Solution = { equation: Equation, variables: Record<string, Expression>, multiplied: Equation, expanded: Equation, moved: Equation, ans: Equation, normalize: boolean }

// Canonicalize fractional coefficients and sort the factors within each term.
function normalizeTermProducts(side: Expression): Expression {
	const combined = side.mapExpressions(part => part.isProduct() && part.factors.some(factor => factor.isFractionLike()) ? part.simplify(['combineMinusSignsInFractions', 'combineMinusSignsInProducts', 'combineProductFractions', 'removeOnesFromProducts']) : part)
	return combined.simplify(['sortProducts'])
}

export function gradeInput(data: GradingData<Solution>, step: number) {
	const { equation: original, variables, normalize } = data.solution!
	const prerequisites = [requirements.noVariableInDenominator(variables.x)]
	switch (step) {
		case 1: return gradeFields(data, { multiplied: (answer, expected) => gradeEquation(answer, expected, { original, prerequisites }) })
		case 2: return gradeFields(data, { expanded: (answer, expected) => gradeEquation(answer, expected, { original, prerequisites: [...prerequisites, requirements.noUnexpandedBrackets] }) })
		case 3: return gradeFields(data, { moved: (answer, expected) => gradeEquation(answer, expected, { original, prerequisites, comparison: { compareLeft: areConstantMultiples, compareRight: areExactlyEqual, allowSideSwitch: false } }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeEquation(answer, expected, { original, prerequisites, comparison: { preprocessSide: normalizeTermProducts, compareSide: areExactlyEqual, allowSideSwitch: false, allowNegatingBothSides: !normalize } }) })
	}
}
