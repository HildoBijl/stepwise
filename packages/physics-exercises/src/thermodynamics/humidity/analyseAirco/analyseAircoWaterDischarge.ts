import { interpolateTable, interpolateTableInput } from '@step-wise/interpolation'
import { type Quantity } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'analyseAirco',
	...createStepExerciseMetadata(['readMollierDiagram', 'readMollierDiagram', 'readMollierDiagram', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { T1, startRH, T4, endRH } = getCycle()
	T1 = T1.setDecimals(0).roundToPrecision().setDecimals(0)
	T4 = T4.setDecimals(0).roundToPrecision().setDecimals(0)
	startRH = startRH.setUnit('%').setDecimals(0).roundToPrecision()
	endRH = endRH.setUnit('%').setDecimals(0).roundToPrecision()
	return { T1, startRH, T4, endRH }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1, T4 } = parameters
	let { startRH, endRH } = parameters
	startRH = startRH.simplify()
	endRH = endRH.simplify()
	const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const startAH = startRH.multiply(startAHmax).setDecimals(0).setDisplayPower(0)
	const endAH = endRH.multiply(endAHmax).setDecimals(0).setDisplayPower(0)
	const dAH = startAH.subtract(endAH)
	const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)
	const T3 = interpolateTableInput(endAH, maximumHumidityByTemperature)!.setDecimals(0)
	return { ...parameters, T2, T3, startAH, startAHmax, endAH, endAHmax, dAH }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeHumidity(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } })
}
function gradeTemperature(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 1, significantDigitTolerance: 1 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { startAH: gradeHumidity })
		case 2: return gradeFields(data, { endAH: gradeHumidity })
		case 3: return gradeFields(data, { T3: gradeTemperature })
		case 4: return gradeFields(data, { dAH: gradeHumidity })
		default: return gradeFields(data, { T3: gradeTemperature, dAH: gradeHumidity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
