import { interpolateTable, interpolateTableInput } from '@step-wise/interpolation'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties, maximumHumidityByTemperature } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

const { cp } = gasProperties.air

// Metadata.
const metadata = {
	...createStepExerciseMetadata(['analyseAirco', 'calculateSpecificHeatAndMechanicalWork', 'massFlowTrick']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { T1, startRH, T4, endRH } = getCycle()
	T1 = T1.setDecimals(0).roundToPrecision().setDecimals(0)
	T4 = T4.setDecimals(0).roundToPrecision().setDecimals(0)
	startRH = startRH.setUnit('%').setDecimals(0).roundToPrecision()
	endRH = endRH.setUnit('%').setDecimals(0).roundToPrecision()
	const mdot = getRandomQuantity({ min: 3, max: 15, unit: 'kg/s', significantDigits: 2 })
	return { T1, startRH, T4, endRH, mdot }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1, T4, mdot } = parameters
	let { startRH, endRH } = parameters
	startRH = startRH.simplify()
	endRH = endRH.simplify()
	const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const startAH = startRH.multiply(startAHmax).setDecimals(0).setDisplayPower(0)
	const endAH = endRH.multiply(endAHmax).setDecimals(0).setDisplayPower(0)
	const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)
	const T3 = interpolateTableInput(endAH, maximumHumidityByTemperature)!.setDecimals(0)
	const qcool = cp.multiply(T1.subtract(T3)).setUnit('kJ/kg').setMinimumSignificantDigits(2)
	const qheat = cp.multiply(T4.subtract(T3)).setUnit('kJ/kg').setMinimumSignificantDigits(2)
	const Pcool = mdot.multiply(qcool).setUnit('kW')
	const Pheat = mdot.multiply(qheat).setUnit('kW')
	return { ...parameters, T2, T3, startAH, startAHmax, endAH, endAHmax, cp, qcool, qheat, Pcool, Pheat }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeEnergyTransfer(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.05, significantDigitTolerance: 1 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { T3: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 1, significantDigitTolerance: 1 } }) })
		case 2: return gradeFields(data, { qcool: gradeEnergyTransfer, qheat: gradeEnergyTransfer })
		default: return gradeFields(data, { Pcool: gradeEnergyTransfer, Pheat: gradeEnergyTransfer })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
