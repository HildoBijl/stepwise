import { epsilon, degreesToRadians, sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeTriangleEquation, gradeTriangleAnswers } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateTriangle',
	...createStepExerciseMetadata([undefined, undefined, undefined, and('solveLinearEquation', 'applySineCosineTangent')]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['α', 'β', 'γ']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const α = randomInteger(5, 17) * 5
		const c = randomInteger(6, 12)
		const a = randomInteger(2, c - 1)
		if (a <= c * Math.sin(degreesToRadians(α)) + epsilon) continue
		return { α: asExpression(α), γ: asExpression(sample(variableSet)), a: asExpression(a), c: asExpression(c), rotation: randomNumber(0, 2 * Math.PI), reflection: randomBoolean() }
	}
	throw new Error('Failed to generate valid side-side-angle triangle parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { α, γ, a, c } = parameters
	const variables = { α, γ, a, c }

	// Determine the solution.
	const rule = 0 // Use the sine rule.
	const equation = asEquation('a/sin(α) = c/sin(γ)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const intermediateEquation = asEquation('sin(γ) = c/a*sin(α)', undefined, { angleUnit: 'degrees' }).substitute(variables).combine()
	const γ1 = intermediateEquation.right.arcsin()
	const γ2 = asExpression(180, undefined, { angleUnit: 'degrees' }).subtract(γ1).combine()
	const numSolutions = 2

	// Determine corresponding b values.
	const b1 = asExpression('c*cos(α) + sqrt((c*cos(α))^2 - (c^2-a^2))', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const b2 = asExpression('c*cos(α) - sqrt((c*cos(α))^2 - (c^2-a^2))', undefined, { angleUnit: 'degrees' }).substitute(variables)
	return { ...parameters, variables, rule, equation, intermediateEquation, γ1, γ2, b1, b2, numSolutions }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { rule: gradeMultipleChoice })
		case 2: return gradeFields(data, { equation: (answer, expected) => gradeTriangleEquation(answer, expected, data.solution!.rule) })
		case 3: return gradeFields(data, { numSolutions: gradeMultipleChoice })
		case 4: return gradeTriangleAnswers(data, 'γ', [data.solution!.γ1, data.solution!.γ2], false)
		default: return gradeTriangleAnswers(data, 'γ', [data.solution!.γ1, data.solution!.γ2], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
