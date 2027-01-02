import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateMissedWork',
	...createStepExerciseMetadata(['calculateEntropyChange', 'calculateEntropyChange', undefined, 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { k, Rs, cv } = gasProperties.air

function generateParameters() {
	const pAtm = new Quantity('1.0 bar')
	const TAtm = getRandomQuantity({ min: 275, max: 300, decimals: 0, unit: 'K' })
	const Vmax = getRandomQuantity({ min: 300, max: 600, unit: 'cm^3' })
	const m = pAtm.multiply(Vmax).divide(Rs.multiply(TAtm)).setUnit('kg').setSignificantDigits(2).roundToPrecision()
	const V2 = Vmax
	const p2p = getRandomQuantity({ min: 1.3, max: 1.8, unit: 'bar' })
	const T2p = TAtm.multiply(p2p.divide(pAtm)).setUnit('K').setDecimals(-1).roundToPrecision().setDecimals(0)
	const volumeFactor = randomNumber(12, 20)
	const V1 = V2.divide(volumeFactor)
	const T1 = T2p.multiply(Math.pow(volumeFactor, k.number - 1)).setDecimals(-1).roundToPrecision().setDecimals(0)
	const n = getRandomQuantity({ min: 1.32, max: 1.39, unit: '' })
	const T2 = T1.multiply(Math.pow(volumeFactor, 1 - n.number)).setDecimals(-1).roundToPrecision().setDecimals(0)
	return { m, TAtm, T1, T2, T2p }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { m, TAtm, T1, T2, T2p } = parameters
	const dS12p = new Quantity('0 J/K')
	const dS2p2 = m.multiply(cv).multiply(Math.log(T2.number / T2p.number)).setUnit('J/K')
	const dS = dS12p.add(dS2p2)
	const Wm = TAtm.multiply(dS).setUnit('J')
	return { ...parameters, cv, dS12p, dS2p2, dS, Wm }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { dS12p: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { dS2p2: gradeCalculatedQuantity })
		case 3: return gradeFields(data, { dS: gradeCalculatedQuantity })
		default: return gradeFields(data, { Wm: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
