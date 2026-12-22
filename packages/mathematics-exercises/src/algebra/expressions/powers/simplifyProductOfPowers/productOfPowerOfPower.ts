import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeNestedPowerInput as gradeInput } from './grading.ts'

// ax^b(x^c)^d = ax^(b+cd).

// Metadata.
const metadata = {
	skill: 'simplifyProductOfPowers',
	...createStepExerciseMetadata(['rewritePower', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd']
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const a = randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] })
	return {
		x: sample(variableSet),
		a,
		b: randomInteger(2, 6),
		c: randomInteger(2, 5),
		d: randomInteger(2, 5),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const expression = asExpression('a*x^b(x^c)^d').substitute(variables).removeTrivial()
	const powersReducedStep = expression.removeTrivial(['flattenNestedPowers'])
	const powersReduced = powersReducedStep.removeTrivial(['combineNumbersInProducts', 'evaluateNumericPowers'])
	const powersMergedStep = powersReduced.removeTrivial(['combineLikeFactors'])
	const ans = powersMergedStep.combine()
	return { ...parameters, variables, expression, powersReducedStep, powersReduced, powersMergedStep, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
