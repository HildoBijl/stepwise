import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../../gasTurbines/tools/index.ts'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'useIsentropicEfficiency',
	...createStepExerciseMetadata(['poissonsLaw', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation', 'calculateSpecificHeatAndMechanicalWork']),
} satisfies StepExerciseMetadata

// Parameters.
const { k, cp } = gasProperties.air

function generateParameters() {
	let { p1, T1, p2, etai: etaio } = getCycle()
	p1 = p1.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	p2 = p2.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	T1 = T1.setDecimals(0).roundToPrecision()
	etaio = etaio.setUnit('%').setDecimals(0).roundToPrecision()
	return { p1, p2, T1, etaio }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, p2, T1, etaio } = parameters
	const etai = etaio.simplify()
	const T2p = T1.multiply(p2.divide(p1).value.toPower(1 - 1 / k.number)).setDecimals(0)
	const wti = cp.multiply(T2p.subtract(T1)).setUnit('J/kg')
	const wt = wti.divide(etai).setUnit('J/kg')
	const T2 = T1.add(wt.divide(cp)).setUnit('K').setDecimals(0)
	return { ...parameters, k, cp, etai, T2p, wti, wt, T2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { T2p: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { wti: gradeCalculatedQuantity })
		case 3: return gradeFields(data, { wt: gradeCalculatedQuantity })
		default: return gradeFields(data, { T2: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
