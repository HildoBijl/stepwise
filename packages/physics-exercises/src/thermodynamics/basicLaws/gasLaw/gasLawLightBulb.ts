import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'gasLaw',
	...createStepExerciseMetadata([['calculateWithVolume', 'calculateWithPressure', 'calculateWithTemperature'], 'specificGasConstant', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const V = getRandomQuantity({ min: 40, max: 200, decimals: -1, unit: 'cm^3' }).adjustSignificantDigits(1)
	const p = getRandomQuantity({ min: 200, max: 800, significantDigits: 2, unit: 'mbar' }).adjustSignificantDigits(1)
	const T = getRandomQuantity({ min: 15, max: 30, decimals: 0, unit: 'degC' })
	return { V, p, T }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p, V, T } = parameters
	const { Rs } = gasProperties.argon
	const Vs = V.simplify()
	const ps = p.simplify()
	const Ts = T.simplify()
	const m = ps.multiply(Vs).divide(Rs.multiply(Ts)).setUnit('kg')
	return { ...parameters, ps, Vs, m, Rs, Ts }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeFields(data, { Vs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeFields(data, { ps: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
				case 3: return gradeFields(data, { Ts: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
			}
		case 2: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01 }, unit: { target: 'unchanged' } }) })
		default: return gradeFields(data, { m: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
