import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (ax^b)^c = a^c*x^(bc).

// Metadata.
const metadata = {
	skill: 'simplifyProductOfPowers',
	...createStepExerciseMetadata(['rewritePower', 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c']
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const a = randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] })
	return {
		x: sample(variableSet),
		a,
		b: randomInteger(2, 6),
		c: randomInteger(2, Math.abs(a) >= 6 ? 3 : 4),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const expression = asExpression('(a*x^b)^c').substitute(variables).removeTrivial()
	const bracketsExpanded = expression.removeTrivial(['expandPowersOfProducts', 'combineMinusSignsInPowers'])
	const numbersSimplified = bracketsExpanded.removeTrivial(['combineNumbersInProducts', 'evaluateNumericPowers'])
	const powersMerged = numbersSimplified.removeTrivial(['flattenNestedPowers'])
	const ans = powersMerged.combine()
	return { ...parameters, variables, expression, bracketsExpanded, numbersSimplified, powersMerged, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
