import { sample } from '@step-wise/js-utils'
import { type Expression, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata, GetStaticSolutionData } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeAdvancedDerivative as gradeInput } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'findAdvancedDerivative',
	...createStepExerciseMetadata([undefined, undefined, ['applyChainRule', 'lookUpElementaryDerivative'], undefined]),
	weight: 3,
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [f] = getRandomElementaryFunctions(1, false, false, false).map(func => func.substitute('x', x))
	const [g1, g2] = getRandomElementaryFunctions(2, false, false, false).map(func => func.substitute('x', x))
	return { f, g1, g2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getStaticSolution({ parameters }: GetStaticSolutionData<ExerciseParameters>) {
	const { f, g1, g2 } = parameters
	const method = 0
	const x = f.collectVariables()[0]
	const g = g1.substitute(x, g2).flatten()
	const h = f.multiply(g).flatten()
	return { ...parameters, method, x, f, g, h }
}
type StaticSolution = ReturnType<typeof getStaticSolution>

function getSolution({ inputDependency, staticSolution }: GetSolutionData<ExerciseParameters, StaticSolution, boolean>) {
	if (!staticSolution.f || !staticSolution.g) throw new Error('Expected the product-rule solution to contain functions f and g.')
	const switched = inputDependency ?? false
	const f = switched ? staticSolution.g : staticSolution.f
	const g = switched ? staticSolution.f : staticSolution.g
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.multiply(g).add(f.multiply(gDerivative))
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { switched, f, g, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = StaticSolution & ReturnType<typeof getSolution>

type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, boolean>

// The input dependency is whether or not f and g are switched.
function updateInputDependency({ previousInputDependency, staticSolution, input }: CallbackData['updateInputDependency']): boolean | undefined {
	if (input.f === undefined && input.g === undefined) return previousInputDependency
	if (!staticSolution.f || !staticSolution.g) throw new Error('Expected the product-rule static solution to contain functions f and g.')
	const inputF = input.f as Expression | undefined
	const inputG = input.g as Expression | undefined
	return !!(inputF && inputG && expressionComparisons.areEquivalent(inputF, staticSolution.g) && expressionComparisons.areEquivalent(inputG, staticSolution.f))
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution, boolean>({ metadata, generateParameters, getStaticSolution, updateInputDependency, getSolution, gradeInput })
