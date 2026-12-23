import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeNumericSystem } from '../grading.ts'

// ax + by = c.
// dx + ey = f.

// Metadata.
const metadata = {
	skill: 'solveSystemOfLinearEquations',
	...createStepExerciseMetadata(['solveMultiVariableLinearEquation', 'substituteAnExpression', 'solveLinearEquation', 'substituteANumber']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y'] as const
const constants = ['a', 'b', 'c', 'd', 'e', 'f'] as const
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const variableSet = sample(availableVariableSets)
	const x = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
	const y = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
	let a = 0, b = 0, d = 0, e = 0

	// On a non-invertible system, redo the generation.
	for (let attempt = 0; attempt < 100; attempt++) {
		a = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
		b = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
		d = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
		e = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [0] })
		if (a * e - b * d !== 0) break
	}
	if (a * e - b * d === 0) throw new Error('Failed to generate an invertible linear system after 100 attempts.')

	// Set up parameters.
	const c = a * x + b * y
	const f = d * x + e * y
	return { ...selectRandomVariables(variableSet, usedVariables), a, b, c, d, e, f }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Extract parameters variables.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const eq1 = asEquation('ax + by = c', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const eq2 = asEquation('dx + ey = f', { interpretEAsConstant: false }).substitute(variables).removeTrivial()

	// Solve the steps.
	const eq1Solution = asExpression('(c-b*y)/a', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const eq2Substituted = eq2.substitute(variables.x, eq1Solution)
	const eq2SubstitutedStep1 = asEquation('d*(c-b*y)+a*e*y=a*f', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const eq2SubstitutedStep2 = asEquation('d*c-d*b*y+a*e*y=a*f', { interpretEAsConstant: false }).substitute(variables).cancel()
	const eq2SubstitutedStep3 = asEquation('-d*b*y+a*e*y=a*f-d*c', { interpretEAsConstant: false }).substitute(variables).combine()
	const eq2SubstitutedStep4 = asExpression('a*f-d*c', { interpretEAsConstant: false }).substitute(variables).cancel().divide(asExpression('a*e-d*b', { interpretEAsConstant: false }).substitute(variables).cancel())

	// Find the solution.
	const { a, b, c, d, e, f } = parameters
	const x = asExpression((b * f - e * c) / (b * d - a * e), { interpretEAsConstant: false })
	const y = asExpression((a * f - d * c) / (a * e - b * d), { interpretEAsConstant: false })
	return { ...parameters, variables, eq1, eq2, eq1Solution, eq2Substituted, eq2SubstitutedStep1, eq2SubstitutedStep2, eq2SubstitutedStep3, eq2SubstitutedStep4, x, y }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeNumericSystem })
