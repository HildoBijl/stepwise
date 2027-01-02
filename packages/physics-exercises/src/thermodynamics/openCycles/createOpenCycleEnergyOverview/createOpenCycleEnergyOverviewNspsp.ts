import { or } from '@step-wise/skill-setup'
import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters, getSolution as getCycleParametersRaw } from '../calculateOpenCycle/calculateOpenCycleNspsp.ts'

// Metadata.
const metadata = {
	skill: 'createOpenCycleEnergyOverview',
	...createStepExerciseMetadata(['calculateSpecificHeatAndMechanicalWork', 'calculateSpecificHeatAndMechanicalWork', 'calculateSpecificHeatAndMechanicalWork', or('calculateSpecificHeatAndMechanicalWork', 'calculateWithEnthalpy')]),
} satisfies StepExerciseMetadata

// Parameters.
const { cv, cp } = gasProperties.air
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getCycleParameters(parameters: ReturnType<typeof generateParameters>) {
	let { k, Rs, p1, v1, T1, p2, v2, T2, p3, v3, T3, p4, v4, T4 } = getCycleParametersRaw(parameters)
	p1 = p1.setSignificantDigits(3); v1 = v1.setSignificantDigits(3); T1 = T1.setSignificantDigits(3)
	p2 = p2.setSignificantDigits(3); v2 = v2.setSignificantDigits(3); T2 = T2.setSignificantDigits(3)
	p3 = p3.setSignificantDigits(3); v3 = v3.setSignificantDigits(3); T3 = T3.setSignificantDigits(3)
	p4 = p4.setSignificantDigits(3); v4 = v4.setSignificantDigits(3); T4 = T4.setSignificantDigits(3)
	return { k, Rs, p1, v1, T1, p2, v2, T2, p3, v3, T3, p4, v4, T4 }
}

export function getSolution(parameters: ExerciseParameters) {
	const cycleParameters = getCycleParameters(parameters)
	const { T1, T2, T3, T4 } = cycleParameters
	const cvSimplified = cv.simplify()
	const cpSimplified = cp.simplify()
	const q12 = new Quantity('0 J/kg')
	const wt12 = cpSimplified.multiply(T1.subtract(T2)).setUnit('J/kg')
	const q23 = cpSimplified.multiply(T3.subtract(T2)).setUnit('J/kg')
	const wt23 = new Quantity('0 J/kg')
	const q34 = new Quantity('0 J/kg')
	const wt34 = cpSimplified.multiply(T3.subtract(T4)).setUnit('J/kg')
	const q41 = cpSimplified.multiply(T1.subtract(T4)).setUnit('J/kg')
	const wt41 = new Quantity('0 J/kg')
	const qn = q12.add(q23).add(q34).add(q41).setMinimumSignificantDigits(2)
	const wn = wt12.add(wt23).add(wt34).add(wt41).setMinimumSignificantDigits(2)
	return { ...parameters, ...cycleParameters, cv: cvSimplified, cp: cpSimplified, q12, wt12, q23, wt23, q34, wt34, q41, wt41, qn, wn }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { q12: gradeEnergyQuantity, wt12: gradeEnergyQuantity })
		case 2: return gradeFields(data, { q23: gradeEnergyQuantity, wt23: gradeEnergyQuantity })
		case 3: return gradeFields(data, { q34: gradeEnergyQuantity, wt34: gradeEnergyQuantity })
		case 4: return gradeFields(data, { q41: gradeEnergyQuantity, wt41: gradeEnergyQuantity })
		default: return gradeFields(data, {
			q12: gradeEnergyQuantity,
			wt12: gradeEnergyQuantity,
			q23: gradeEnergyQuantity,
			wt23: gradeEnergyQuantity,
			q34: gradeEnergyQuantity,
			wt34: gradeEnergyQuantity,
			q41: gradeEnergyQuantity,
			wt41: gradeEnergyQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
