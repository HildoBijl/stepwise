import { type Quantity } from '@step-wise/physics-core'
import { refrigerantDatasets, getSaturationPressure, getRefrigerantPropertiesFromPressureAndTemperature, getRefrigerantPropertiesFromPressureAndEntropy } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'analyseCoolingCycle',
	...createStepExerciseMetadata(['createCoolingCycleOverview', 'useIsentropicEfficiency', ['calculateWithCOP', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, etai, P } = getCycle()
	TCold = TCold.setDecimals(0).roundToPrecision()
	TWarm = TWarm.setDecimals(0).roundToPrecision()
	dTCold = dTCold.setDecimals(0).roundToPrecision()
	dTWarm = dTWarm.setDecimals(0).roundToPrecision()
	dTSuperheating = dTSuperheating.setDecimals(0).roundToPrecision()
	dTSubcooling = dTSubcooling.setDecimals(0).roundToPrecision()
	etai = etai.setDecimals(2).roundToPrecision()
	P = P.setUnit('kW').setSignificantDigits(2).roundToPrecision()
	return { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, etai, P }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, etai, P } = parameters
	const refrigerantData = refrigerantDatasets[refrigerant]
	const TEvap = TCold.subtract(dTCold)
	const TCond = TWarm.add(dTWarm)
	const T1 = TEvap.add(dTSuperheating)
	const T3 = TCond.subtract(dTSubcooling)
	const pEvap = getSaturationPressure(refrigerantData, TEvap)!.setSignificantDigits(2)
	const pCond = getSaturationPressure(refrigerantData, TCond)!.setSignificantDigits(2)
	const point1 = getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, pEvap, T1)!
	const point2p = getRefrigerantPropertiesFromPressureAndEntropy(refrigerantData, pCond, point1.entropy)!
	const point3 = getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, pCond, T3)!
	const h1 = point1.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h2p = point2p.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h3 = point3.enthalpy.setUnit('kJ/kg').setDecimals(0)
	const h4 = h3
	const s1 = point1.entropy.setUnit('kJ/kg*K').setDecimals(2)
	const wtp = h2p.subtract(h1)
	const wt = wtp.divide(etai)
	const h2 = h1.add(wt)
	const qin = h1.subtract(h4)
	const qout = h2.subtract(h3)
	const epsilon = qin.divide(wt).setUnit('')
	const COP = qout.divide(wt).setUnit('')
	const mdot = P.divide(wt).setUnit('kg/s')
	return { ...parameters, refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, TEvap, TCond, pEvap, pCond, T1, T3, h1, h2, h2p, h3, h4, s1, wtp, wt, etai, qin, qout, epsilon, COP, mdot, P }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeEnthalpy(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 4000, significantDigitTolerance: 2 } })
}
function gradePerformance(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.4, relativeTolerance: 0.05, significantDigitTolerance: 2 } })
}
function gradeMassFlow(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.1, significantDigitTolerance: 2 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { h1: gradeEnthalpy, h2p: gradeEnthalpy, h3: gradeEnthalpy, h4: gradeEnthalpy })
		case 2: return gradeFields(data, { h2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 6000, significantDigitTolerance: 2 } }) })
		case 3:
			switch (substep) {
				case 1: return gradeFields(data, { epsilon: gradePerformance, COP: gradePerformance })
				case 2: return gradeFields(data, { mdot: gradeMassFlow })
			}
		default: return gradeFields(data, { epsilon: gradePerformance, COP: gradePerformance, mdot: gradeMassFlow })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
