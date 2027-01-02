import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { and } from '@step-wise/skill-setup'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { saturatedSteamPropertiesByTemperature, saturatedSteamPropertiesByPressure } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'useVaporFraction',
	setup: and('lookUpSteamProperties', 'linearInterpolation'),
	...createStepExerciseMetadata(['lookUpSteamProperties', 'linearInterpolation', 'linearInterpolation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const type = randomInteger(1, 2)
	const x = getRandomQuantity({ min: 0.1, max: 0.9, unit: '' })
	if (type === 1) {
		const temperatureRange = saturatedSteamPropertiesByTemperature.inputAxes[0]
		const T = temperatureRange[randomInteger(0, Math.min(25, temperatureRange.length))]
		const hx0 = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'enthalpyLiquid')!
		const hx1 = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'enthalpyVapor')!
		const h = hx0.add(x.multiply(hx1.subtract(hx0))).setDecimals(0).roundToPrecision()
		return { type, T, h }
	}
	const pressureRange = saturatedSteamPropertiesByPressure.inputAxes[0]
	const p = pressureRange[randomInteger(0, Math.min(25, pressureRange.length))]
	const hx0 = interpolateTable(p, saturatedSteamPropertiesByPressure, 'enthalpyLiquid')!
	const hx1 = interpolateTable(p, saturatedSteamPropertiesByPressure, 'enthalpyVapor')!
	const h = hx0.add(x.multiply(hx1.subtract(hx0))).setDecimals(0).roundToPrecision()
	return { type, p, h }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { type, T, p, h } = parameters
	const value = type === 1 ? T! : p!
	const table = type === 1 ? saturatedSteamPropertiesByTemperature : saturatedSteamPropertiesByPressure
	const hx0 = interpolateTable(value, table, 'enthalpyLiquid')!
	const hx1 = interpolateTable(value, table, 'enthalpyVapor')!
	const sx0 = interpolateTable(value, table, 'entropyLiquid')!
	const sx1 = interpolateTable(value, table, 'entropyVapor')!
	const x = h.subtract(hx0).divide(hx1.subtract(hx0)).setUnit('')
	const s = sx0.add(x.multiply(sx1.subtract(sx0)))
	return { ...parameters, hx0, hx1, x, sx0, sx1, s }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeTableProperty(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } })
}
function gradeCalculatedProperty(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.002, significantDigitTolerance: 1 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { hx0: gradeTableProperty, hx1: gradeTableProperty, sx0: gradeTableProperty, sx1: gradeTableProperty })
		case 2: return gradeFields(data, { x: gradeCalculatedProperty })
		default: return gradeFields(data, { s: gradeCalculatedProperty })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
