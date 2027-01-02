import { randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

const { Rs } = gasProperties.oxygen

// Metadata.
const metadata = {
	skill: 'gasLaw',
	...createStepExerciseMetadata([['calculateWithVolume', 'calculateWithMass', 'calculateWithTemperature'], 'specificGasConstant', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const p = getRandomQuantity({ min: 180, max: 300, significantDigits: 2, unit: 'bar' })
	const V = getRandomQuantity({ min: 3, max: 18, significantDigits: randomInteger(2, 3), unit: 'l' })
	const T = getRandomQuantity({ min: 3, max: 18, significantDigits: 2, unit: 'degC' })
	const m = p.multiply(V).divide(Rs.multiply(T.setUnit('K'))).setUnit('kg').roundToPrecision()
	return { V, m, T }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { V, m, T } = parameters
	const Vs = V.simplify()
	const Ts = T.simplify()
	const ms = m
	const p = ms.multiply(Rs).multiply(Ts).divide(Vs).setUnit('Pa')
	return { ...parameters, p, Vs, ms, Rs, Ts }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeFields(data, { Vs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeFields(data, { ms: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
				case 3: return gradeFields(data, { Ts: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
			}
		case 2: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01 }, unit: { target: 'normalizedPrefixes' } }) })
		default: return gradeFields(data, { p: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
