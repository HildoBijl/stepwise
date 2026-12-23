import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asExpression, expressionOperations } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeSingleSumInput as gradeInput } from './grading.ts'

// (c/x)/(a/x^2 + b/(xy)) = (cxy)/(ay+bx).

// Metadata.
const metadata = {
	skill: 'simplifyFractionOfFractionSumsWithMultipleVariables',
	...createStepExerciseMetadata(['addFractionsWithMultipleVariables', 'simplifyFractionOfFractionsWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y']
const constants = ['a', 'b', 'c']
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(2, 12),
		b: randomInteger(2, 12),
		c: randomInteger(2, 12),
		plus: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { multiplyNumeratorAndDenominator } = expressionOperations
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const gcdValue = gcd(parameters.a, parameters.b, parameters.c)
	const fraction1 = asExpression('a/x^2').substitute(variables)
	const fraction2 = asExpression('b/(xy)').substitute(variables)
	const numerator = asExpression('c/x').substitute(variables)
	const denominator = parameters.plus ? fraction1.add(fraction2) : fraction1.subtract(fraction2)
	const expression = numerator.divide(denominator)
	const fraction1Intermediate = multiplyNumeratorAndDenominator(fraction1, variables.y).mergeNumbers(['combineLikeFactors'])
	const fraction2Intermediate = multiplyNumeratorAndDenominator(fraction2, variables.x).mergeNumbers(['combineLikeFactors'])
	const intermediateSplit = parameters.plus ? fraction1Intermediate.add(fraction2Intermediate) : fraction1Intermediate.subtract(fraction2Intermediate)
	const intermediate = (parameters.plus ? fraction1Intermediate.numerator.add(fraction2Intermediate.numerator) : fraction1Intermediate.numerator.subtract(fraction2Intermediate.numerator)).divide(fraction1Intermediate.denominator).combine()
	const expressionWithIntermediate = numerator.divide(intermediate)
	const ans = asExpression(`(${parameters.c / gcdValue}xy)/(${parameters.a / gcdValue}y ${parameters.plus ? '+' : '-'} ${parameters.b / gcdValue}x)`).substitute(variables).combine()
	return { ...parameters, variables, gcdValue, fraction1, fraction2, numerator, denominator, expression, fraction1Intermediate, fraction2Intermediate, intermediateSplit, intermediate, expressionWithIntermediate, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
