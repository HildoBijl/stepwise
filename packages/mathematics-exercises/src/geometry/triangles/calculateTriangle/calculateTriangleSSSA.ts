import { sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeNumericExpression, gradeTriangleEquation, gradeTriangleAnswers } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateTriangle',
	...createStepExerciseMetadata([undefined, undefined, undefined, and('solveLinearEquation', 'applySineCosineTangent')]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['α', 'β', 'γ']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const a = randomInteger(2, 12)
		const b = randomInteger(2, 12)
		const c = randomInteger(2, 12)
		if (a + b <= c || a + c <= b || b + c <= a) continue
		return { α: asExpression(sample(variableSet)), a: asExpression(a), b: asExpression(b), c: asExpression(c), rotation: randomNumber(0, 2 * Math.PI), reflection: randomBoolean() }
	}
	throw new Error('Failed to generate valid side-side-side triangle parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { α, a, b, c } = parameters
	const variables = { α, a, b, c }

	// Define solution method data.
	const rule = 1 // Use the cosine rule.
	const equationRaw = asEquation('a^2 = b^2 + c^2 - 2*b*c*cos(α)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const equation = equationRaw.combine()
	const numSolutions = 1

	// Determine the remaining side a.
	const intermediateEquation = asEquation('cos(α) = (b^2 + c^2 - a^2)/(2*b*c)', undefined, { angleUnit: 'degrees' }).substitute(variables).combine()
	α = intermediateEquation.right.arccos()
	return { ...parameters, variables, rule, equationRaw, equation, numSolutions, intermediateEquation, α }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { rule: gradeMultipleChoice })
		case 2: return gradeFields(data, { equation: (answer, expected) => gradeTriangleEquation(answer, expected, data.solution!.rule) })
		case 3: return gradeFields(data, { numSolutions: gradeMultipleChoice })
		case 4: return gradeFields(data, { α: gradeNumericExpression })
		default: return gradeTriangleAnswers(data, 'α', [data.solution!.α], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
