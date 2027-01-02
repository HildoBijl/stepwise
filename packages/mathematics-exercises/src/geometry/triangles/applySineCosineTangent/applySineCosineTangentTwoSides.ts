import { sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { type Expression, asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeTrigonometry as gradeInput } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'applySineCosineTangent',
	...createStepExerciseMetadata([undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['α', 'β', 'γ']
function generateParameters() {
	// Determine the sides.
	const notGiven = randomInteger(0, 2) // Is a, b or c not given?
	const sides: Partial<Record<'a' | 'b' | 'c', Expression>> = {}
	if (notGiven === 0) {
		const b = randomInteger(2, 10)
		sides.b = asExpression(b)
		sides.c = asExpression(randomInteger(b + 1, 12))
	} else if (notGiven === 1) {
		const a = randomInteger(2, 10)
		sides.a = asExpression(a)
		sides.c = asExpression(randomInteger(a + 1, 12))
	} else {
		sides.a = asExpression(randomInteger(2, 10))
		sides.b = asExpression(randomInteger(2, 10))
	}

	// Gather all data into a parameters.
	return { ...sides, beta: asExpression(sample(variableSet)), rotation: randomNumber(0, 2 * Math.PI), reflection: randomBoolean() }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Determine which case we are dealing with.
	let { a, b, c } = parameters
	const notGiven = a === undefined ? 0 : b === undefined ? 1 : 2

	// Set up a variables object for substitutions.
	const variables: Record<string, Expression> = { β: parameters.beta }
	if (a !== undefined) variables.a = a
	if (b !== undefined) variables.b = b
	if (c !== undefined) variables.c = c

	// Determine which rule to apply: sine (0), cosine (1) or tangent (2).
	const rule = notGiven
	const equation = asEquation(['sin(β) = b/c', 'cos(β) = a/c', 'tan(β) = b/a'][rule], undefined, { angleUnit: 'degrees' }).substitute(variables)
	const ansRaw = asExpression(['asin(b/c)', 'acos(a/c)', 'atan(b/a)'][rule], undefined, { angleUnit: 'degrees' }).substitute(variables)
	const ans = ansRaw.combine()
	const canSimplifyAns = !expressionComparisons.areExactlyEqual(ans, ansRaw)

	// Calculate the remaining side.
	if (notGiven === 0) a = asExpression('sqrt(c^2 - b^2)').substitute(variables)
	else if (notGiven === 1) b = asExpression('sqrt(c^2 - a^2)').substitute(variables)
	else c = asExpression('sqrt(a^2 + b^2)').substitute(variables)
	if (!a || !b || !c) throw new Error('Expected three sides after solving the right triangle.')
	return { ...parameters, a, b, c, notGiven, variables, rule, equation, ansRaw, ans, canSimplifyAns }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
