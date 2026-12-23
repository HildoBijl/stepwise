import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { lcm } from '@step-wise/math-tools'
import { asExpression, expressionOperations } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeMergeInput as gradeInput } from './grading.ts'

// 1/(ax) + 1/(by) = (by + ax)/(abxy).

// Metadata.
const metadata = {
	skill: 'addFractionsWithMultipleVariables',
	...createStepExerciseMetadata([undefined, ['simplifyFractionWithVariables', 'simplifyFractionWithVariables'], 'addLikeFractionsWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y']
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
	const { plus, a, b } = parameters
	const leftExpression = asExpression('1/(ax)').substitute(variables)
	const rightExpression = asExpression('1/(by)').substitute(variables)
	const expression = plus ? leftExpression.add(rightExpression) : leftExpression.subtract(rightExpression)
	const lcmValue = lcm(a, b)
	const denominator = asExpression(`${lcmValue}xy`).substitute(variables).flatten(['sortProducts'])
	const leftAns = multiplyNumeratorAndDenominator(multiplyNumeratorAndDenominator(leftExpression, lcmValue / a), variables.y).removeTrivial(['combineNumbersInProducts', 'sortProducts'])
	const rightAns = multiplyNumeratorAndDenominator(multiplyNumeratorAndDenominator(rightExpression, lcmValue / b), variables.x).removeTrivial(['combineNumbersInProducts', 'sortProducts'])
	const ans = (plus ? leftAns.numerator.add(rightAns.numerator) : leftAns.numerator.subtract(rightAns.numerator)).divide(denominator)
	return { ...parameters, variables, leftExpression, rightExpression, expression, lcmValue, denominator, leftAns, rightAns, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
