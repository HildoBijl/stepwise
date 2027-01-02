import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../../gasTurbines/tools/index.ts'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'useIsentropicEfficiency',
	...createStepExerciseMetadata(['poissonsLaw', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { k, cp } = gasProperties.air

function generateParameters() {
	let { p1, T1, p2, etai } = getCycle()
	p1 = p1.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	p2 = p2.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	T1 = T1.setDecimals(0).roundToPrecision()
	const T2p = T1.multiply(Math.pow(p2.number / p1.number, 1 - 1 / k.number))
	const T2 = T1.add(T2p.subtract(T1).divide(etai)).setDecimals(0).roundToPrecision()
	return { p1, p2, T1, T2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, p2, T1, T2 } = parameters
	const T2p = T1.multiply(p2.divide(p1).value.toPower(1 - 1 / k.number)).setDecimals(0)
	const wt = cp.multiply(T2.subtract(T1)).setUnit('J/kg')
	const wti = cp.multiply(T2p.subtract(T1)).setUnit('J/kg')
	const etai = wti.divide(wt).setUnit('')
	return { ...parameters, k, cp, T2p, wt, wti, etai }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { T2p: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { wt: gradeCalculatedQuantity, wti: gradeCalculatedQuantity })
		default: return gradeFields(data, { etai: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
