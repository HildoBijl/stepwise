import { interpolateTableOutputs } from '@step-wise/interpolation'
import { type Quantity } from '@step-wise/physics-core'
import { saturatedSteamPropertiesByPressure, superheatedSteamProperties } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'createRankineCycleOverview',
	...createStepExerciseMetadata(['lookUpSteamProperties', undefined, 'lookUpSteamProperties', 'recognizeProcessTypes', 'useVaporFraction']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { pc, pe, T2 } = getCycle()
	pc = pc.setSignificantDigits(2).roundToPrecision()
	pe = pe.setDecimals(0).roundToPrecision()
	T2 = T2.setDecimals(0).roundToPrecision()
	return { pc, pe, T2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { pc, pe, T2 } = parameters
	const saturatedProperties = interpolateTableOutputs(pc, saturatedSteamPropertiesByPressure)
	const hx0 = saturatedProperties.enthalpyLiquid!
	const hx1 = saturatedProperties.enthalpyVapor!
	const sx0 = saturatedProperties.entropyLiquid!
	const sx1 = saturatedProperties.entropyVapor!
	const h1 = hx0
	const s1 = sx0
	const h4 = h1
	const s4 = s1

	const superheatedProperties = interpolateTableOutputs([pe, T2], superheatedSteamProperties)
	const h2 = superheatedProperties.enthalpy!
	const s2 = superheatedProperties.entropy!

	const s3 = s2
	const x3 = s3.subtract(sx0).divide(sx1.subtract(sx0)).setUnit('')
	const h3 = hx0.add(x3.multiply(hx1.subtract(hx0)))
	return { ...parameters, hx0, hx1, sx0, sx1, h1, s1, h2, s2, h3, s3, x3, h4, s4 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeQuantityValue(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.002, significantDigitTolerance: 2 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { h4: gradeQuantityValue })
		case 2: return gradeFields(data, { h1: gradeQuantityValue })
		case 3: return gradeFields(data, { h2: gradeQuantityValue, s2: gradeQuantityValue })
		case 4: return gradeFields(data, { s3: gradeQuantityValue })
		case 5: return gradeFields(data, { h3: gradeQuantityValue })
		default: return gradeFields(data, { h1: gradeQuantityValue, h2: gradeQuantityValue, h3: gradeQuantityValue, h4: gradeQuantityValue })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
