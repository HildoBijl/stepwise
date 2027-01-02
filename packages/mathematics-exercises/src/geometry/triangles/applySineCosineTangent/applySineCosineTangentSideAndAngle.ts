import { sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeTrigonometry as gradeInput } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'applySineCosineTangent',
	...createStepExerciseMetadata([undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
function generateParameters() {
	// Determine what is known and what is requested.
	const known = randomInteger(0, 2) // Is a, b or c known?
	const requested = randomInteger(0, 2, { exclude: [known] }) // Is a, b or c requested?

	// Gather all data into a parameters.
	return {
		known,
		x: asExpression(randomInteger(2, known === 2 ? 12 : 10)),
		beta: asExpression(randomInteger(5, 13) * 5),
		requested,
		y: asExpression(sample(variableSet)),
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Determine which case we are dealing with.
	const { x, known, beta, y, requested } = parameters
	const variables = { [['a', 'b', 'c'][known]]: x, [['a', 'b', 'c'][requested]]: y, β: beta }

	// Determine the rule to apply.
	const rule = 3 - (known + requested) // 0 for sine, 1 for cosine, 2 for tangent.
	const equation = asEquation(['sin(β)=b/c', 'cos(β)=a/c', 'tan(β)=b/a'][rule], undefined, { angleUnit: 'degrees' }).substitute(variables)

	// Depending on what is known, determine a, b and c.
	let a, b, c
	if (known === 0) {
		a = x
		b = asExpression('a*tan(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
		c = asExpression('a/cos(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	} else if (known === 1) {
		a = asExpression('b/tan(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
		b = x
		c = asExpression('b/sin(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	} else {
		a = asExpression('c*cos(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
		b = asExpression('c*sin(β)', undefined, { angleUnit: 'degrees' }).substitute(variables)
		c = x
	}

	// Determine the solution.
	const ansRaw = [a, b, c][requested]
	const ans = ansRaw.combine()
	const canSimplifyAns = !expressionComparisons.areExactlyEqual(ans, ansRaw)
	return { ...parameters, a, b, c, variables, rule, equation, ansRaw, ans, canSimplifyAns }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
