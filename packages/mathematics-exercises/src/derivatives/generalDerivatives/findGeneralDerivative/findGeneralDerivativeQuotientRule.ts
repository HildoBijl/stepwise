import { pickKeys, sample, randomInteger } from '@step-wise/js-utils'
import type { Expression } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata, GetStaticSolutionData } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeDerivative, gradeFunctionSplit } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'findGeneralDerivative',
	...createStepExerciseMetadata([undefined, undefined, 'applyQuotientRule']),
	weight: 2,
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [fRaw, g] = getRandomElementaryFunctions(2, false, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	return { c, fRaw, g }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getStaticSolution({ parameters }: GetStaticSolutionData<ExerciseParameters>) {
	const { c, fRaw, g } = parameters
	const method = 1
	const f = fRaw.multiplyLeft(c).cancel()
	const h = f.divide(g).flatten()
	const x = h.collectVariables()[0]
	return { ...parameters, method, x, f, h }
}
type StaticSolution = ReturnType<typeof getStaticSolution>
type DerivativeInputDependency = { f?: Expression, g?: Expression, adjusted?: boolean }

function getSolution({ inputDependency, staticSolution }: GetSolutionData<ExerciseParameters, StaticSolution, DerivativeInputDependency>) {
	const adjustedSolution = inputDependency ?? {}
	const f = adjustedSolution.f ?? staticSolution.f
	const g = adjustedSolution.g ?? staticSolution.g
	if (!f || !g) throw new Error('Expected the quotient-rule solution to contain functions f and g.')
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.multiply(g).subtract(f.multiply(gDerivative)).divide(g.toPower(2))
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...adjustedSolution, f, g, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = StaticSolution & ReturnType<typeof getSolution>

// The input dependency is the functions f and g when correctly given, and otherwise an empty object.
function updateInputDependency({ previousInputDependency, staticSolution, input }: CallbackData['updateInputDependency']): DerivativeInputDependency | undefined {
	if (input.f === undefined && input.g === undefined) return previousInputDependency
	const selectedInput = pickKeys(input, ['f', 'g']) as { f?: Expression, g?: Expression }
	if (!staticSolution.f || !staticSolution.g || !staticSolution.h) throw new Error('Expected the static solution to contain functions f, g and h.')
	return gradeFunctionSplit(selectedInput, { f: staticSolution.f, g: staticSolution.g, h: staticSolution.h }, 'quotient').correct ? { f: selectedInput.f, g: selectedInput.g, adjusted: true } : {}
}

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, DerivativeInputDependency>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { method: gradeMultipleChoice })
		case 2: return gradeFunctionSplit(data.input as { f?: Expression, g?: Expression }, data.solution!, 'quotient')
		default: return gradeFields(data, { derivative: (answer, expected) => gradeDerivative(answer, expected, data.solution!.h, data.solution!.derivativeRaw) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution, DerivativeInputDependency>({ metadata, generateParameters, getStaticSolution, updateInputDependency, getSolution, gradeInput })
