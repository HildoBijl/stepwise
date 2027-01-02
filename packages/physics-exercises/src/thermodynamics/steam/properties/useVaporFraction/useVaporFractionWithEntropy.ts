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
		const sx0 = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'entropyLiquid')!
		const sx1 = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'entropyVapor')!
		const s = sx0.add(x.multiply(sx1.subtract(sx0))).setDecimals(3).roundToPrecision()
		return { type, T, s }
	}
	const pressureRange = saturatedSteamPropertiesByPressure.inputAxes[0]
	const p = pressureRange[randomInteger(0, Math.min(25, pressureRange.length))]
	const sx0 = interpolateTable(p, saturatedSteamPropertiesByPressure, 'entropyLiquid')!
	const sx1 = interpolateTable(p, saturatedSteamPropertiesByPressure, 'entropyVapor')!
	const s = sx0.add(x.multiply(sx1.subtract(sx0))).setDecimals(3).roundToPrecision()
	return { type, p, s }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { type, T, p, s } = parameters
	const value = type === 1 ? T! : p!
	const table = type === 1 ? saturatedSteamPropertiesByTemperature : saturatedSteamPropertiesByPressure
	const hx0 = interpolateTable(value, table, 'enthalpyLiquid')!
	const hx1 = interpolateTable(value, table, 'enthalpyVapor')!
	const sx0 = interpolateTable(value, table, 'entropyLiquid')!
	const sx1 = interpolateTable(value, table, 'entropyVapor')!
	const x = s.subtract(sx0).divide(sx1.subtract(sx0)).setUnit('')
	const h = hx0.add(x.multiply(hx1.subtract(hx0)))
	return { ...parameters, sx0, sx1, x, hx0, hx1, h }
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
		default: return gradeFields(data, { h: gradeCalculatedProperty })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
