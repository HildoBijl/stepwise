import { sample, randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, getElementaryFunctionFromTerm, gradeDerivative, gradeDerivativePart } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'findBasicDerivative',
	...createStepExerciseMetadata([[undefined, undefined, undefined], ['lookUpElementaryDerivative', 'lookUpElementaryDerivative', 'lookUpElementaryDerivative'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
const functionSet = ['f', 'g', 'h']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const [f1, f2, f3] = getRandomElementaryFunctions(3, false)
		const x = sample(variableSet)
		const c1 = randomInteger(-12, 12, { exclude: [0] })
		const c2 = randomInteger(-12, 12, { exclude: [0] })
		const c3 = randomInteger(-12, 12, { exclude: [0] })
		const func = f1.multiplyLeft(c1).add(f2.multiplyLeft(c2)).add(f3.multiplyLeft(c3)).substitute('x', x).cancel(['combineProductFractions']) // Do not turn 10 * 10^x into 10^(x+1).
		if (func.isSum() && func.terms.length === 3) return { x, f: sample(functionSet), func }
	}
	throw new Error('Failed to generate a derivative containing three distinct terms after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { func } = parameters
	if (!func.isSum()) throw new Error('Expected a sum containing three elementary-function terms.')
	const { constant: c1, func: f1 } = getElementaryFunctionFromTerm(func.terms[0])
	const { constant: c2, func: f2 } = getElementaryFunctionFromTerm(func.terms[1])
	const { constant: c3, func: f3 } = getElementaryFunctionFromTerm(func.terms[2])
	const f1Derivative = f1.differentiate().combine().sort()
	const f2Derivative = f2.differentiate().combine().sort()
	const f3Derivative = f3.differentiate().combine().sort()
	const derivative = c1.multiply(f1Derivative).add(c2.multiply(f2Derivative)).add(c3.multiply(f3Derivative)).combine()
	return { ...parameters, c1, c2, c3, f1, f2, f3, f1Derivative, f2Derivative, f3Derivative, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeFields(data, { f1: gradeDerivativePart })
				case 2: return gradeFields(data, { f2: gradeDerivativePart })
				case 3: return gradeFields(data, { f3: gradeDerivativePart })
			}
		case 2:
			switch (substep) {
				case 1: return gradeFields(data, { f1Derivative: gradeDerivativePart })
				case 2: return gradeFields(data, { f2Derivative: gradeDerivativePart })
				case 3: return gradeFields(data, { f3Derivative: gradeDerivativePart })
			}
		default: return gradeFields(data, { derivative: (answer, expected) => gradeDerivative(answer, expected, data.solution!.func) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
