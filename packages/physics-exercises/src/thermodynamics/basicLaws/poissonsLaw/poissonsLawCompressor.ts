import { sample } from '@step-wise/js-utils'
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
	...createStepExerciseMetadata([['calculateWithPressure', undefined], 'specificHeatRatio', undefined, 'solveExponentEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['methane', 'helium', 'hydrogen'] as const

function generateParameters() {
	const gas = sample(gases)
	const V2 = getRandomQuantity({ min: 20, max: 120, decimals: 0, unit: 'l' })
	const p1 = getRandomQuantity({ min: 2, max: 10, decimals: 1, unit: 'bar' })
	const p2 = getRandomQuantity({ min: 200, max: 300, decimals: -1, unit: 'bar' }).setDecimals(0)
	return { gas, V2, p1, p2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { gas, p1, p2, V2 } = parameters
	const p1s = p1
	const p2s = p2
	const V2s = V2
	const { k } = gasProperties[gas]
	const eq = 0
	const V1 = V2.multiply(p2.divide(p1).value.toPower(k.value.invert()))
	return { ...parameters, k, p1s, p2s, V2s, eq, V1 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeMatchingUnits(data, 'p1s', 'p2s', { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } })
				case 2: return gradeFields(data, { V2s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } }) })
			}
		case 2: return gradeFields(data, { k: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015 } }) })
		case 3: return gradeFields(data, { eq: gradeMultipleChoice })
		default: return gradeFields(data, { V1: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
