import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateEntropyChange',
	...createStepExerciseMetadata(['calculateWithTemperature', 'solveLinearEquation', 'solveLinearEquation', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
export function generateParameters() {
	const Qo = getRandomQuantity({ min: 2, max: 10, significantDigits: 2, unit: 'kJ' })
	const Two = getRandomQuantity({ min: 500, max: 1000, decimals: -2, unit: 'degC' }).setDecimals(0)
	const Tco = getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'degC' })
	return { Qo, Two, Tco }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { Qo, Two, Tco } = parameters
	const Q = Qo.simplify()
	const Tw = Two.simplify()
	const Tc = Tco.simplify()
	const Qw = Q.multiply(-1)
	const Qc = Q
	const dSw = Qw.divide(Tw)
	const dSc = Qc.divide(Tc)
	const dS = dSw.add(dSc)
	return { ...parameters, Q, Tw, Tc, Qw, Qc, dSw, dSc, dS }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			Tw: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }),
			Tc: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }),
		})
		case 2: return gradeFields(data, { dSc: gradeCalculatedQuantity })
		case 3: return gradeFields(data, { dSw: gradeCalculatedQuantity })
		default: return gradeFields(data, { dS: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
