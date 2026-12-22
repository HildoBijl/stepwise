import { sample, randomBoolean } from '@step-wise/js-utils'
import { type Quantity, getRandomQuantity, getRandomExponentialQuantity } from '@step-wise/physics-core'
import { type RefrigerantPhase, refrigerantDatasets, getRefrigerantPropertiesFromPressureAndTemperature, getRefrigerantPropertiesFromPressureAndEnthalpy, getRefrigerantPropertiesFromPressureAndEntropy, getSaturatedMixturePropertiesFromTemperature } from '@step-wise/physics-data'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'determineRefrigerantProcess' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = {
	refrigerant: string
	phase1: RefrigerantPhase
	T1: Quantity
	x1?: Quantity
	p1?: Quantity
	p2: Quantity
}
function generateParameters(): ExerciseParameters {
	for (let attempt = 0; attempt < 100; attempt++) {
		const refrigerant = sample(Object.keys(refrigerantDatasets))
		const refrigerantData = refrigerantDatasets[refrigerant]
		const minPressure = refrigerantData.tablesByPressure[0].pressure.setUnit('bar').number
		const maxPressure = refrigerantData.criticalPoint.pressure.setUnit('bar').number * 0.8
		const pressure1 = getRandomExponentialQuantity({ min: minPressure, max: minPressure * 6, unit: 'bar' })
		const pressure2 = getRandomExponentialQuantity({ min: maxPressure / 6, max: maxPressure, unit: 'bar' })
		let point2 = getRefrigerantPropertiesFromPressureAndEnthalpy(refrigerantData, pressure2, getRandomQuantity({ min: 350, max: 500, unit: 'kJ/kg' }))
		if (!point2) continue
		let point1 = getRefrigerantPropertiesFromPressureAndEntropy(refrigerantData, pressure1, point2.entropy)
		if (!point1) continue
		if (randomBoolean()) [point1, point2] = [point2, point1]

		const parameters: ExerciseParameters = {
			refrigerant,
			phase1: point1.phase,
			T1: point1.temperature.setDecimals(0).roundToPrecision(),
			...(point1.phase === 'mixture'
				? { x1: point1.vaporFraction!.setDecimals(2).roundToPrecision().setDisplayPower(0) }
				: { p1: point1.pressure.setSignificantDigits(2).roundToPrecision() }),
			p2: point2.pressure.setSignificantDigits(2).roundToPrecision(),
		}
		const checkedPoint1 = parameters.phase1 === 'mixture' ? getSaturatedMixturePropertiesFromTemperature(refrigerantData, parameters.T1, parameters.x1!) : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, parameters.p1!, parameters.T1)
		if (!checkedPoint1) continue
		const checkedPoint2 = getRefrigerantPropertiesFromPressureAndEntropy(refrigerantData, parameters.p2, checkedPoint1.entropy)
		if (!checkedPoint2) continue
		return parameters
	}
	throw new Error('Failed to generate a valid isentropic refrigerant process after 100 attempts.')
}

// Solution.
type ExerciseSolution = { refrigerant: string, phase1: RefrigerantPhase, p1: Quantity, T1: Quantity, x1?: Quantity, h1: Quantity, s1: Quantity, phase2: RefrigerantPhase, p2: Quantity, T2: Quantity, x2?: Quantity, h2: Quantity, s2: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { refrigerant, phase1, T1, x1, p1, p2 } }: CallbackData['getSolution']) {
	const refrigerantData = refrigerantDatasets[refrigerant]
	const point1 = phase1 === 'mixture' ? getSaturatedMixturePropertiesFromTemperature(refrigerantData, T1, x1!)! : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, p1!, T1)!
	const point2 = getRefrigerantPropertiesFromPressureAndEntropy(refrigerantData, p2, point1.entropy)!
	return {
		refrigerant,
		phase1,
		p1: point1.pressure.setSignificantDigits(2),
		T1: point1.temperature.setDecimals(0),
		x1: point1.vaporFraction?.setDecimals(2).setDisplayPower(0),
		h1: point1.enthalpy.setDecimals(0),
		s1: point1.entropy.setDecimals(2),
		phase2: point2.phase,
		p2: point2.pressure.setSignificantDigits(2),
		T2: point2.temperature.setDecimals(0),
		x2: point2.vaporFraction?.setDecimals(2).setDisplayPower(0),
		h2: point2.enthalpy.setDecimals(0),
		s2: point2.entropy.setDecimals(2),
	}
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		h1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 4000, significantDigitTolerance: 2 } }),
		h2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 4000, significantDigitTolerance: 2 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
