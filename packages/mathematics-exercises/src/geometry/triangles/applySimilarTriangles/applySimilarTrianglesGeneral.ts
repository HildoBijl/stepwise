import { sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeExpression } from '@step-wise/mathematics-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables } from '#generationTools'

import { gradeRatioEquation } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'applySimilarTriangles',
	...createStepExerciseMetadata([undefined, undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const sampleTriangles = [[1, 1, 'sqrt(2)'], [1, 'sqrt(3)', 2], [1, 2, 'sqrt(5)'], [3, 4, 5], [5, 12, 13]]
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['a', 'b', 'c'] as const
function generateParameters() {
	// Generate random data.
	const given = randomInteger(0, 2) // Is a, b or c already given?
	const triangle = sample(sampleTriangles).map(expression => asExpression(expression))
	const variableSet = sample(availableVariableSets)
	const variables = selectRandomVariables(variableSet, usedVariables)

	// Gather all data into a parameters.
	return {
		a: given === 0 ? asExpression(randomInteger(2, 20)) : variables.a,
		b: given === 1 ? asExpression(randomInteger(2, 20)) : variables.b,
		c: given === 2 ? asExpression(randomInteger(2, 30)) : variables.c,
		La: triangle[0],
		Lb: triangle[1],
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Extract all the variables.
	let { a, b, c, La, Lb } = parameters
	const Lc = asExpression('sqrt(L_a^2 + L_b^2)').substitute({ L_a: La, L_b: Lb }).combine()
	const variables = { a, b, c, L_a: La, L_b: Lb, L_c: Lc }

	// Determine the solution.
	let given, equation1, equation2, ans1Raw, ans2Raw
	if (a.isNumeric()) {
		given = 0
		equation1 = asEquation('a/L_a=b/L_b').substitute(variables)
		equation2 = asEquation('a/L_a=c/L_c').substitute(variables)
		ans1Raw = asExpression('a*(L_b/L_a)').substitute(variables)
		ans2Raw = asExpression('a*(L_c/L_a)').substitute(variables)
	} else if (b.isNumeric()) {
		given = 1
		equation1 = asEquation('a/L_a=b/L_b').substitute(variables)
		equation2 = asEquation('b/L_b=c/L_c').substitute(variables)
		ans1Raw = asExpression('b*(L_a/L_b)').substitute(variables)
		ans2Raw = asExpression('b*(L_c/L_b)').substitute(variables)
	} else {
		given = 2
		equation1 = asEquation('a/L_a=c/L_c').substitute(variables)
		equation2 = asEquation('b/L_b=c/L_c').substitute(variables)
		ans1Raw = asExpression('c*(L_a/L_c)').substitute(variables)
		ans2Raw = asExpression('c*(L_b/L_c)').substitute(variables)
	}
	const ans1 = ans1Raw.combine()
	const ans2 = ans2Raw.combine()

	// Define the right variables.
	let x, y, z
	if (given === 0) {
		x = b
		y = c
		z = a
		b = ans1
		c = ans2
	} else if (given === 1) {
		x = a
		y = c
		z = b
		a = ans1
		c = ans2
	} else {
		x = a
		y = b
		z = c
		a = ans1
		b = ans2
	}
	return { ...parameters, given, a, b, c, La, Lb, Lc, x, y, z, equation1, equation2, ans1Raw, ans2Raw, ans1, ans2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { equation1: gradeRatioEquation })
		case 2: return gradeFields(data, { ans1: gradeExpression })
		case 3: return gradeFields(data, { equation2: gradeRatioEquation })
		case 4: return gradeFields(data, { ans2: gradeExpression })
		default: return gradeFields(data, { ans1: gradeExpression, ans2: gradeExpression })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
