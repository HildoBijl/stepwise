import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, expressionOperations } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeMergeInput as gradeInput } from './grading.ts'

// ay/x + bz/y = (ay^2 + bxz)/(xy).

// Metadata.
const metadata = {
	skill: 'addFractionsWithMultipleVariables',
	...createStepExerciseMetadata([undefined, ['simplifyFractionWithVariables', 'simplifyFractionWithVariables'], 'addLikeFractionsWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z']
const constants = ['a', 'b']
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		plus: randomBoolean(),
		a: randomInteger(2, 12),
		b: randomInteger(2, 12),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { multiplyNumeratorAndDenominator } = expressionOperations
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const { plus } = parameters
	const leftExpression = asExpression('(ay)/x').substitute(variables)
	const rightExpression = asExpression('(bz)/y').substitute(variables)
	const expression = plus ? leftExpression.add(rightExpression) : leftExpression.subtract(rightExpression)
	const denominator = asExpression('xy').substitute(variables).flatten(['sortProducts'])
	const leftAns = multiplyNumeratorAndDenominator(leftExpression, variables.y).removeTrivial(['combineNumbersInProducts', 'combineLikeFactors', 'combineNumbersInSums', 'sortProducts'])
	const rightAns = multiplyNumeratorAndDenominator(rightExpression, variables.x).removeTrivial(['combineNumbersInProducts', 'combineLikeFactors', 'combineNumbersInSums', 'sortProducts'])
	const ans = (plus ? leftAns.numerator.add(rightAns.numerator) : leftAns.numerator.subtract(rightAns.numerator)).divide(denominator)
	return { ...parameters, variables, leftExpression, rightExpression, expression, denominator, leftAns, rightAns, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
