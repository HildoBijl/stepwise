import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asExpression, expressionOperations } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeTwoSumsInput as gradeInput } from './grading.ts'

// (a/w + b/x)/(c/y + d/z).

// Metadata.
const metadata = {
	skill: 'simplifyFractionOfFractionSumsWithMultipleVariables',
	...createStepExerciseMetadata(['addFractionsWithMultipleVariables', 'addFractionsWithMultipleVariables', 'simplifyFractionOfFractionsWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c', 'd'], ['w', 'x', 'y', 'z'], ['p', 'q', 'r', 's']]
const usedVariables = ['w', 'x', 'y', 'z']
const constants = ['a', 'b', 'c', 'd']
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(2, 12),
		b: randomInteger(2, 12),
		c: randomInteger(2, 12),
		d: randomInteger(2, 12),
		plus1: randomBoolean(),
		plus2: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { multiplyNumeratorAndDenominator } = expressionOperations
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const fraction1 = asExpression('a/w').substitute(variables)
	const fraction2 = asExpression('b/x').substitute(variables)
	const fraction3 = asExpression('c/y').substitute(variables)
	const fraction4 = asExpression('d/z').substitute(variables)
	const numerator = parameters.plus1 ? fraction1.add(fraction2) : fraction1.subtract(fraction2)
	const denominator = parameters.plus2 ? fraction3.add(fraction4) : fraction3.subtract(fraction4)
	const expression = numerator.divide(denominator)
	const gcdValue = gcd(parameters.a, parameters.b, parameters.c, parameters.d)
	const fraction1Intermediate = multiplyNumeratorAndDenominator(fraction1, variables.x).flatten(['sortProducts'])
	const fraction2Intermediate = multiplyNumeratorAndDenominator(fraction2, variables.w).flatten(['sortProducts'])
	const fraction3Intermediate = multiplyNumeratorAndDenominator(fraction3, variables.z).flatten(['sortProducts'])
	const fraction4Intermediate = multiplyNumeratorAndDenominator(fraction4, variables.y).flatten(['sortProducts'])
	const numeratorSplit = parameters.plus1 ? fraction1Intermediate.add(fraction2Intermediate) : fraction1Intermediate.subtract(fraction2Intermediate)
	const denominatorSplit = parameters.plus2 ? fraction3Intermediate.add(fraction4Intermediate) : fraction3Intermediate.subtract(fraction4Intermediate)
	const numeratorIntermediate = (parameters.plus1 ? fraction1Intermediate.numerator.add(fraction2Intermediate.numerator) : fraction1Intermediate.numerator.subtract(fraction2Intermediate.numerator)).divide(fraction1Intermediate.denominator).combine()
	const denominatorIntermediate = (parameters.plus2 ? fraction3Intermediate.numerator.add(fraction4Intermediate.numerator) : fraction3Intermediate.numerator.subtract(fraction4Intermediate.numerator)).divide(fraction3Intermediate.denominator).combine()
	const intermediate = numeratorIntermediate.divide(denominatorIntermediate)
	const intermediateFlipped = intermediate.numerator.multiply(intermediate.denominator.invert())
	const intermediateMerged = intermediateFlipped.flatten(['combineProductFractions'])
	const ans = asExpression(`((${parameters.a / gcdValue}x ${parameters.plus1 ? '+' : '-'} ${parameters.b / gcdValue}w)yz)/(wx(${parameters.c / gcdValue}z ${parameters.plus2 ? '+' : '-'} ${parameters.d / gcdValue}y))`).substitute(variables).removeTrivial(['sortProducts'])
	return { ...parameters, variables, fraction1, fraction2, fraction3, fraction4, numerator, denominator, expression, gcdValue, fraction1Intermediate, fraction2Intermediate, fraction3Intermediate, fraction4Intermediate, numeratorSplit, denominatorSplit, numeratorIntermediate, denominatorIntermediate, intermediate, intermediateFlipped, intermediateMerged, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
