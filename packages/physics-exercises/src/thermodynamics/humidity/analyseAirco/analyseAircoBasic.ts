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
	...createStepExerciseMetadata(['readMollierDiagram', 'readMollierDiagram', 'readMollierDiagram']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { T1, T3, T4, startRH } = getCycle()
	T1 = T1.setDecimals(0).roundToPrecision().setDecimals(0)
	T3 = T3.setDecimals(0).roundToPrecision().setDecimals(0)
	T4 = T4.setDecimals(0).roundToPrecision().setDecimals(0)
	startRH = startRH.setUnit('%').setDecimals(0).roundToPrecision()
	return { T1, T3, T4, startRH }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1, T3, T4 } = parameters
	let { startRH } = parameters
	startRH = startRH.simplify()
	const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const startAH = startRH.multiply(startAHmax).setDisplayPower(0)
	const endAH = interpolateTable(T3, maximumHumidityByTemperature)!.setSignificantDigits(2).setDisplayPower(0)
	const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const endRH = endAH.divide(endAHmax).setUnit('')
	const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)
	return { ...parameters, T2, startAH, startAHmax, endRH, endAH, endAHmax }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeHumidity(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { startAH: gradeHumidity })
		case 2: return gradeFields(data, { endAH: gradeHumidity })
		default: return gradeFields(data, { endRH: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.04, significantDigitTolerance: 1 } }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
