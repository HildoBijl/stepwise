import { type Quantity } from '@step-wise/physics-core'
import { refrigerantDatasets, getSaturationPressure, getRefrigerantPropertiesFromPressureAndTemperature, getRefrigerantPropertiesFromPressureAndEnthalpy, getRefrigerantPropertiesFromPressureAndEntropy } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getBasicCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'createCoolingCycleOverview',
	...createStepExerciseMetadata(['findFridgeTemperatures', 'determineRefrigerantProcess', 'determineRefrigerantProcess', 'determineRefrigerantProcess', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling } = getBasicCycle()
	TCold = TCold.setDecimals(0).roundToPrecision()
	TWarm = TWarm.setDecimals(0).roundToPrecision()
	dTCold = dTCold.setDecimals(0).roundToPrecision()
	dTWarm = dTWarm.setDecimals(0).roundToPrecision()
	dTSuperheating = dTSuperheating.setDecimals(0).roundToPrecision()
	dTSubcooling = dTSubcooling.setDecimals(0).roundToPrecision()
	return { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling } = parameters
	const refrigerantData = refrigerantDatasets[refrigerant]
	const TEvap = TCold.subtract(dTCold)
	const TCond = TWarm.add(dTWarm)
	const T1 = TEvap.add(dTSuperheating)
	const T3 = TCond.subtract(dTSubcooling)
	const pEvap = getSaturationPressure(refrigerantData, TEvap)!.setSignificantDigits(2)
	const pCond = getSaturationPressure(refrigerantData, TCond)!.setSignificantDigits(2)
	const point1 = getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, pEvap, T1)!
	const point2 = getRefrigerantPropertiesFromPressureAndEntropy(refrigerantData, pCond, point1.entropy)!
	const point3 = getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, pCond, T3)!
	const point4 = getRefrigerantPropertiesFromPressureAndEnthalpy(refrigerantData, pEvap, point3.enthalpy)!
	const h1 = point1.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h2 = point2.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h3 = point3.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h4 = point4.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const s1 = point1.entropy.setUnit('kJ/kg*K').setDecimals(2)
	return { ...parameters, refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, TEvap, TCond, pEvap, pCond, T1, T3, h1, h2, h3, h4, s1 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeTemperature(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 1, significantDigitTolerance: 1 } })
}
function gradeEnthalpy(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 4000, significantDigitTolerance: 2 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { TEvap: gradeTemperature, TCond: gradeTemperature })
		case 2: return gradeFields(data, { h1: gradeEnthalpy })
		case 3: return gradeFields(data, { h2: gradeEnthalpy })
		case 4: return gradeFields(data, { h3: gradeEnthalpy })
		case 5: return gradeFields(data, { h4: gradeEnthalpy })
		default: return gradeFields(data, { h1: gradeEnthalpy, h2: gradeEnthalpy, h3: gradeEnthalpy, h4: gradeEnthalpy })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
