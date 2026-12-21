import { type Equation, type EquationComparison, type VariableLike, equationComparisons } from '@step-wise/cas'

import type { GradingRequirement, RequirementCode } from '../../grading/index.ts'
import { type ExpressionRequirementCode, expressionRequirements } from '../../expression/index.ts'

import { onEquationSide } from './onEquationSide.ts'

function changedFrom(original: Equation, comparison: EquationComparison = equationComparisons.areEqualExceptOrder) {
	return { code: 'originalEquation', test: (answer: Equation) => !comparison(answer, original) } as const satisfies GradingRequirement<Equation>
}

export const equationRequirements = {
	changedFrom,
	noFractions: onEquationSide(expressionRequirements.noFractions),
	noNestedFractions: onEquationSide(expressionRequirements.noNestedFractions),
	noSumsInNumerators: onEquationSide(expressionRequirements.noSumsInNumerators),
	noUnexpandedNumerators: onEquationSide(expressionRequirements.noUnexpandedNumerators),
	noUnexpandedBrackets: onEquationSide(expressionRequirements.noUnexpandedBrackets),
	noSumsWithinMinus: onEquationSide(expressionRequirements.noSumsWithinMinus),
	noSimilarTerms: onEquationSide(expressionRequirements.noSimilarTerms),
	mergedProductNumbers: onEquationSide(expressionRequirements.mergedProductNumbers),
	noNumberSimplifications: onEquationSide(expressionRequirements.noNumberSimplifications),
	simplifiedExpression: onEquationSide(expressionRequirements.simplifiedExpression),
	noFloats: onEquationSide(expressionRequirements.noFloats),
	noNegativeExponents: onEquationSide(expressionRequirements.noNegativeExponents),
	noPowers: onEquationSide(expressionRequirements.noPowers),
	noUnexpandedPowerBases: onEquationSide(expressionRequirements.noUnexpandedPowerBases),
	noSumsInPowerBases: onEquationSide(expressionRequirements.noSumsInPowerBases),
	mergedPowers: onEquationSide(expressionRequirements.mergedPowers),
	simplifiedFractionNumbers: onEquationSide(expressionRequirements.simplifiedFractionNumbers),
	simplifiedFractionFactors: onEquationSide(expressionRequirements.simplifiedFractionFactors),
	simplifiedFractions: onEquationSide(expressionRequirements.simplifiedFractions),
	noVariableInDenominator: (variable: VariableLike) => onEquationSide(expressionRequirements.noVariableInDenominator(variable)),
	noVariable: (variable: VariableLike) => onEquationSide(expressionRequirements.noVariable(variable)),
}

// Equation requirements can reuse any expression requirement on a selected side.
export type EquationRequirementCode = ExpressionRequirementCode | RequirementCode<typeof equationRequirements[keyof typeof equationRequirements]>
export { onEquationSide } from './onEquationSide.ts'
