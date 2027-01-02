import { or } from '@step-wise/skill-setup'
import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters, getSolution as getCycleParametersRaw } from '../calculateClosedCycle/calculateClosedCycleVTp.ts'

// Metadata.
const metadata = {
	skill: 'createClosedCycleEnergyOverview',
	...createStepExerciseMetadata(['calculateHeatAndWork', 'calculateHeatAndWork', or('calculateHeatAndWork', 'calculateWithInternalEnergy')]),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getCycleParameters(parameters: Parameters<typeof getCycleParametersRaw>[0]) {
	let { m, p1, V1, T1, p2, V2, T2, p3, V3, T3 } = getCycleParametersRaw(parameters)
	p1 = p1.setSignificantDigits(3); V1 = V1.setSignificantDigits(3); T1 = T1.setSignificantDigits(3)
	p2 = p2.setSignificantDigits(3); V2 = V2.setSignificantDigits(3); T2 = T2.setSignificantDigits(3)
	p3 = p3.setSignificantDigits(3); V3 = V3.setSignificantDigits(3); T3 = T3.setSignificantDigits(3)
	return { m, p1, V1, T1, p2, V2, T2, p3, V3, T3 }
}

export function getSolution(parameters: ExerciseParameters) {
	const cycleParameters = getCycleParameters(parameters)
	const { m, V1, T1, p2, V2, T2, p3, V3, T3 } = cycleParameters
	const cv = gasProperties[parameters.medium].cv.simplify()
	const cp = gasProperties[parameters.medium].cp.simplify()
	const Q12 = m.multiply(cv).multiply(T2.subtract(T1)).setUnit('J').setMinimumSignificantDigits(2)
	const W12 = new Quantity('0 J')
	const Q23 = p2.multiply(V2).multiply(Math.log(V3.number / V2.number)).setUnit('J').setMinimumSignificantDigits(2)
	const W23 = Q23
	const Q31 = m.multiply(cp).multiply(T1.subtract(T3)).setUnit('J').setMinimumSignificantDigits(2)
	const W31 = p3.multiply(V1.subtract(V3)).setUnit('J').setMinimumSignificantDigits(2)
	const Qn = Q12.add(Q23).add(Q31).setMinimumSignificantDigits(2)
	const Wn = W12.add(W23).add(W31).setMinimumSignificantDigits(2)
	return { ...parameters, ...cycleParameters, cv, cp, Q12, W12, Q23, W23, Q31, W31, Qn, Wn }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { Q12: gradeEnergyQuantity, W12: gradeEnergyQuantity })
		case 2: return gradeFields(data, { Q23: gradeEnergyQuantity, W23: gradeEnergyQuantity })
		case 3: return gradeFields(data, { Q31: gradeEnergyQuantity, W31: gradeEnergyQuantity })
		default: return gradeFields(data, {
			Q12: gradeEnergyQuantity,
			W12: gradeEnergyQuantity,
			Q23: gradeEnergyQuantity,
			W23: gradeEnergyQuantity,
			Q31: gradeEnergyQuantity,
			W31: gradeEnergyQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
