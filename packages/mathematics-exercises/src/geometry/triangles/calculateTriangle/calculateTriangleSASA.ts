import { approximatelyEqual, sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeExpression } from '@step-wise/mathematics-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeNumericExpression, gradeTriangleAnswers } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateTriangle',
	...createStepExerciseMetadata(['calculateTriangle', 'calculateTriangle', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const sideVariableSet = ['x', 'y', 'z']
const angleVariableSet = ['α', 'β', 'γ']
function generateParameters() {
	const b = randomInteger(3, 12)
	return {
		α: asExpression(randomInteger(5, 24, { exclude: [18] }) * 5), // Ensure there is no 90 degree angle.
		β: asExpression(sample(angleVariableSet)),
		a: asExpression(sample(sideVariableSet)),
		b: asExpression(b),
		c: asExpression(randomInteger(3, 12, { exclude: [b] })), // Don't have a triangle with two equal sides; that's too easy.
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { α, β, a, b, c } = parameters
	const variables = { α, β, a, b, c }

	// Determine a through the cosine rule.
	const numSolutions = 1
	const equation1Raw = asEquation('a^2 = b^2 + c^2 - 2*b*c*cos(α)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const equation1 = equation1Raw.combine()
	const aRaw = equation1.right.sqrt()
	a = aRaw.combine()

	// Determine beta through the cosine rule.
	const equation2Raw = asEquation('b^2 = c^2 + a^2 - 2*c*a*cos(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const equation2 = equation2Raw.combine()
	const intermediateEquation = asEquation('cos(β) = (c^2 + a^2 - b^2)/(2*c*a)', undefined, { angleUnit: 'degrees' }).substitute(variables).combine()
	const βRaw = intermediateEquation.right.arccos()
	β = asExpression('acos((c-b*cos(α))/a)', undefined, { angleUnit: 'degrees' }).substitute({ ...variables, a }).combine()
	return { ...parameters, variables, numSolutions, equation1Raw, equation1, aRaw, a, equation2Raw, equation2, intermediateEquation, βRaw, β }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeTriangleAnswers(data, 'a', [data.solution!.a], true)
		case 2: return gradeFields(data, { βRaw: (answer, expected) => gradeExpression(answer, expected, {
			comparison: (input, correct) => approximatelyEqual(input.substitute(data.solution!.variables.a, data.solution!.a).toNumber(), correct.substitute(data.solution!.variables.a, data.solution!.a).toNumber()),
		}) })
		case 3: return gradeFields(data, { β: gradeNumericExpression })
		default: return gradeTriangleAnswers(data, 'β', [data.solution!.β], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
