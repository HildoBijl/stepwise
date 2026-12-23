import { type Equation, type Expression, equationComparisons, expressionComparisons, serializeExpression } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { diagnoseExpression, diagnoseEquation, diagnoseEquationStructure, equationRequirements, gradeEquation, gradeExpression } from '@step-wise/mathematics-grading'

import { diagnoseRemainingVariable } from '../../grading.ts'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
const { areEqualExceptOrderOrSideSwitch } = equationComparisons
type Solution = { equation: Equation, variables: { x: Expression }, termsMoved: Equation, pulledOut: Equation, ans: Expression }

// Diagnose whether all terms containing the target variable have been collected on one side.
function diagnoseMovedTerms(answer: Equation, expected: Equation, variable: Expression) {
	if (answer.left.dependsOn(variable) && answer.right.dependsOn(variable)) return { code: 'variableOnBothSides' }
	const side = answer.findSide(side => side.dependsOn(variable))?.side
	if (!side) return { code: 'missingVariable' }
	if (!side.isSum()) return { code: 'oneVariable' }
	const term = side.terms.find(term => !term.dependsOn(variable))
	if (term) return { code: 'termWithoutVariable', data: { term: serializeExpression(term) } }
	const reference = answer.left.dependsOn(variable) ? expected : expected.switchSides().negate()
	return diagnoseEquationStructure(answer, reference) ?? diagnoseEquation(answer, expected)
}

// Diagnose errors when pulling the target variable outside brackets.
function diagnosePulledOut(answer: Equation, expected: Equation, variable: Expression) {
	const sideWithoutVariable = answer.findSide(side => !side.dependsOn(variable))?.side
	const sideWithVariable = answer.findSide(side => side.dependsOn(variable))?.side
	if (!sideWithoutVariable) return { code: 'noSideWithoutVariable' }
	if (!sideWithVariable) return { code: 'disappearedVariable' }
	if (!areEqualExceptOrder(sideWithoutVariable, expected.right) && !areEqualExceptOrder(sideWithoutVariable, expected.right.negate())) return { code: 'unequalSideWithoutVariable' }
	if (!areEquivalent(sideWithVariable, expected.left) && !areEquivalent(sideWithVariable, expected.left.negate())) return { code: 'unequalSide' }
	if (!(sideWithVariable.isProduct() && sideWithVariable.factors.length === 2 && sideWithVariable.factors.some(factor => factor.equalStructure(variable)))) return { code: 'notOutsideOfBrackets' }
	return diagnoseEquation(answer, expected)
}

// Allow both side switches and negating both sides.
function compareMovedTerms(answer: Equation, expected: Equation) {
	return areEqualExceptOrderOrSideSwitch(answer, expected) || areEqualExceptOrderOrSideSwitch(answer, expected.negate().normalize())
}

export function gradeWithoutBrackets(data: GradingData<Solution>, step: number) {
	const { equation: original, variables: { x } } = data.solution!
	if (step === 1) return gradeFields(data, { termsMoved: (answer, expected) => gradeEquation(answer, expected, {
		original, comparison: compareMovedTerms, diagnostics: [(input, correct) => diagnoseMovedTerms(input, correct, x)],
	}) })
	if (step === 2) return gradeFields(data, { pulledOut: (answer, expected) => gradeEquation(answer, expected, {
		// Allow the sign to be moved inside the brackets.
		comparison: (input, correct) => areEqualExceptOrderOrSideSwitch(input, correct) || areEqualExceptOrderOrSideSwitch(input, correct.mapRight(side => side.negate()).mapLeft(side => side.mapFactors((factor, index) => index === 1 ? factor.negate() : factor)).normalize()),
		diagnostics: [(input, correct) => diagnosePulledOut(input, correct, x)],
	}) })
	return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { diagnostics: [diagnoseRemainingVariable(x), diagnoseExpression] }) })
}

export function gradeWithBrackets(data: GradingData<Solution & { bracketsExpanded: Equation }>, step: number) {
	if (step === 1) return gradeFields(data, { bracketsExpanded: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: compareMovedTerms, prerequisites: [equationRequirements.noUnexpandedBrackets] }) })
	return gradeWithoutBrackets(data, step - 1)
}
