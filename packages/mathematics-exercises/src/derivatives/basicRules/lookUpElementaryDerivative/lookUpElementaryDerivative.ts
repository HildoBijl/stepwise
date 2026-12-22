import { sample } from '@step-wise/js-utils'
import { type Expression, expressionConstants } from '@step-wise/cas'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { type GradingNote, diagnoseExpression, gradeExpression } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunction } from '../../tools/index.ts'

// Metadata.
const metadata = { skill: 'lookUpElementaryDerivative' } satisfies MonoExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
const functionSet = ['f', 'g', 'h']
type ExerciseParameters = { x: string, f: string, func: Expression }
function generateParameters() {
	const func = getRandomElementaryFunction(true)
	const x = sample(variableSet)
	return { x, f: sample(functionSet), func: func.substitute('x', x) }
}

// Solution.
type ExerciseSolution = { x: string, f: string, func: Expression, derivative: Expression }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']) {
	return { ...parameters, derivative: parameters.func.differentiate().combine() }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		derivative: (answer, expected) => gradeExpression(answer, expected, {
			diagnostics: [(input, solution) => diagnoseDerivative(input, data.parameters.func) ?? diagnoseExpression(input, solution)],
		}),
	})
}

// Explain common mistakes in applying an elementary differentiation rule.
function diagnoseDerivative(answer: Expression, func: Expression): GradingNote | undefined {
	if (func.isPower() && func.exponent.isNumeric()) {
		const n = func.exponent.toNumber()
		if (n === 1) return { code: 'constantDerivative' }
		if (!answer.isProduct()) return { code: 'missingPowerRuleProduct' }
		const coefficient = answer.factors.find(factor => factor.isInteger())
		if (!coefficient) return { code: 'missingPowerRuleCoefficient' }
		if (coefficient.toNumber() !== n) return { code: 'wrongPowerRuleCoefficient' }
		const other = answer.factors.find(factor => !factor.isInteger())
		if (!other) return { code: 'missingPowerRuleVariable' }
		if (n === 2) return { code: 'wrongPowerRuleVariable' }
		if (!other.isPower()) return { code: 'missingPowerRulePower' }
		if (!other.exponent.isInteger() || other.exponent.toNumber() !== n - 1) return { code: 'wrongPowerRuleExponent' }
		return
	}
	if (func.isFraction() && func.denominator.isPower() && func.denominator.exponent.isNumeric()) return { code: 'rewriteNegativePower' }
	if (func.isRoot()) return { code: 'rewriteFractionalPower' }
	if ((func.isPower() && !func.base.equalStructure(expressionConstants.e)) || func.isLog()) return { code: 'checkDerivativeBase' }
	if (func.isInteger()) return { code: answer.isInteger() ? 'checkConstantSlope' : 'constantDerivative' }
	return { code: 'lookUpDerivative' }
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
