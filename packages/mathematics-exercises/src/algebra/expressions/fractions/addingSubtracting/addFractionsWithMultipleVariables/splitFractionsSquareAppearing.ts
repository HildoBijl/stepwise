import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeSplitInput as gradeInput } from './grading.ts'

// ay/x + bz/y = (ay^2 + bxz)/(xy).

// Metadata.
const metadata = {
	skill: 'addFractionsWithMultipleVariables',
	...createStepExerciseMetadata(['addLikeFractionsWithVariables', ['simplifyFractionWithVariables', 'simplifyFractionWithVariables'], undefined]),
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
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const sign = parameters.plus ? '+' : '-'
	const expression = asExpression(`(ay^2${sign}bxz)/(xy)`).substitute(variables).removeTrivial(['combineNumbersInProducts', 'sortProducts'])
	const leftExpression = asExpression('(ay^2)/(xy)').substitute(variables).removeTrivial(['combineNumbersInProducts', 'sortProducts'])
	const rightExpression = asExpression('(bxz)/(xy)').substitute(variables).removeTrivial(['combineNumbersInProducts', 'sortProducts'])
	const split = parameters.plus ? leftExpression.add(rightExpression) : leftExpression.subtract(rightExpression)
	const leftAns = leftExpression.normalize()
	const rightAns = rightExpression.normalize()
	const ans = parameters.plus ? leftAns.add(rightAns) : leftAns.subtract(rightAns)
	return { ...parameters, variables, expression, leftExpression, rightExpression, split, leftAns, rightAns, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
