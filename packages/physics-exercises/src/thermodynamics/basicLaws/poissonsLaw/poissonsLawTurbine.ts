import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeMatchingUnits } from './grading.ts'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	version: 2,
	skill: 'poissonsLaw',
	...createStepExerciseMetadata([[undefined, 'calculateWithPressure'], 'specificHeatRatio', undefined, 'solveExponentEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { k } = gasProperties.air

function generateParameters() {
	const T1 = getRandomQuantity({ min: 700, max: 1200, decimals: -1, unit: 'K' }).setSignificantDigits(3)
	const p1 = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
	const p2 = new Quantity('1.0 bar')
	return { p1, p2, T1 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, p2, T1 } = parameters
	const T1s = T1
	const p1s = p1
	const p2s = p2
	const eq = 2
	const kNum = k.value.number
	const T2 = T1.multiply(p2.divide(p1).value.toPower((kNum - 1) / kNum))
	return { ...parameters, k, p1s, p2s, T1s, T2, eq }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeFields(data, { T1s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeMatchingUnits(data, 'p1s', 'p2s', { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } })
			}
		case 2: return gradeFields(data, { k: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015 } }) })
		case 3: return gradeFields(data, { eq: gradeMultipleChoice })
		default: return gradeFields(data, { T2: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
