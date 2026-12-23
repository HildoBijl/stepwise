import { sample, randomInteger } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeSymbolicSystem } from '../grading.ts'

// ax + wy = b.
// zx + cy = d.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableSystemOfLinearEquations',
	...createStepExerciseMetadata(['solveMultiVariableLinearEquation', 'substituteAnExpression', 'solveMultiVariableLinearEquation', and('substituteAnExpression', 'simplifyFractionOfFractionSumsWithMultipleVariables')]),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c', 'd'], ['w', 'x', 'y', 'z'], ['p', 'q', 'r', 's']]
const usedVariables = ['w', 'x', 'y', 'z'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters() {
	const variableSet = sample(availableVariableSets)
	const a = randomInteger(-6, 6, { exclude: [0, 1] })
	const b = randomInteger(-16, 16)
	const c = randomInteger(-6, 6, { exclude: [0, 1] })
	const d = randomInteger(-16, 16)
	return { ...selectRandomVariables(variableSet, usedVariables), a, b, c, d }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Set up the equations.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const eq1 = asEquation('ax + wy = b').substitute(variables).removeTrivial()
	const eq2 = asEquation('zx + cy = d').substitute(variables).removeTrivial()

	// Solve it step by step.
	const eq1Solution = asExpression('(b - wy)/a').substitute(variables).normalize()
	const eq2Substituted = eq2.substitute(variables.x, eq1Solution)
	const eq2SubstitutedStep1 = asEquation('z*(b - wy) + acy = ad').substitute(variables).cancel()
	const eq2SubstitutedStep2 = asEquation('bz - zwy + acy = ad').substitute(variables).cancel()
	const eq2SubstitutedStep3 = asEquation('-zwy + acy = ad - bz').substitute(variables).cancel()
	const eq2SubstitutedStep4 = asEquation('(-zw + ac)*y = ad - bz').substitute(variables).cancel()
	const y = asExpression('(ad - bz)/(-zw + ac)').substitute(variables).normalize()
	const xRaw = eq1Solution.substitute(variables.y, y)
	const x = xRaw.normalize()

	// Find the solution.
	return { ...parameters, variables, eq1, eq2, eq1Solution, eq2Substituted, eq2SubstitutedStep1, eq2SubstitutedStep2, eq2SubstitutedStep3, eq2SubstitutedStep4, x, xRaw, y }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeSymbolicSystem })
