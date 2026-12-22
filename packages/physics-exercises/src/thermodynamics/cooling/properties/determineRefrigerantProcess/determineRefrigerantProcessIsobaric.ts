import { sample, randomBoolean } from '@step-wise/js-utils'
import { type Quantity, getRandomQuantity, getRandomExponentialQuantity } from '@step-wise/physics-core'
import { type RefrigerantPhase, refrigerantDatasets, getRefrigerantPropertiesFromPressureAndTemperature, getRefrigerantPropertiesFromPressureAndEnthalpy, getSaturatedMixturePropertiesFromTemperature, getSaturatedMixturePropertiesFromPressure } from '@step-wise/physics-data'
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
	phase2: RefrigerantPhase
	x2?: Quantity
	T2?: Quantity
}
function generateParameters(): ExerciseParameters {
	for (let attempt = 0; attempt < 100; attempt++) {
		const refrigerant = sample(Object.keys(refrigerantDatasets))
		const refrigerantData = refrigerantDatasets[refrigerant]
		const pressure = getRandomExponentialQuantity({
			min: refrigerantData.tablesByPressure[0].pressure.setUnit('bar').number,
			max: refrigerantData.criticalPoint.pressure.setUnit('bar').number * 0.8,
			unit: 'bar',
		})
		let point1 = getRefrigerantPropertiesFromPressureAndEnthalpy(refrigerantData, pressure, getRandomQuantity({ min: 150, max: 300, unit: 'kJ/kg' }))
		let point2 = getRefrigerantPropertiesFromPressureAndEnthalpy(refrigerantData, pressure, getRandomQuantity({ min: 350, max: 500, unit: 'kJ/kg' }))
		if (!point1 || !point2) continue
		if (randomBoolean()) [point1, point2] = [point2, point1]

		const parameters: ExerciseParameters = {
			refrigerant,
			phase1: point1.phase,
			T1: point1.temperature.setDecimals(0).roundToPrecision(),
			...(point1.phase === 'mixture'
				? { x1: point1.vaporFraction!.setDecimals(2).roundToPrecision().setDisplayPower(0) }
				: { p1: point1.pressure.setSignificantDigits(2).roundToPrecision() }),
			phase2: point2.phase,
			...(point2.phase === 'mixture'
				? { x2: point2.vaporFraction!.setDecimals(2).roundToPrecision().setDisplayPower(0) }
				: { T2: point2.temperature.setDecimals(0).roundToPrecision() }),
		}
		const checkedPoint1 = parameters.phase1 === 'mixture' ? getSaturatedMixturePropertiesFromTemperature(refrigerantData, parameters.T1, parameters.x1!) : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, parameters.p1!, parameters.T1)
		if (!checkedPoint1) continue
		const checkedPoint2 = parameters.phase2 === 'mixture' ? getSaturatedMixturePropertiesFromPressure(refrigerantData, checkedPoint1.pressure, parameters.x2!) : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, checkedPoint1.pressure, parameters.T2!)
		if (!checkedPoint2) continue
		return parameters
	}
	throw new Error('Failed to generate a valid isobaric refrigerant process after 100 attempts.')
}

// Solution.
type ExerciseSolution = { refrigerant: string, p: Quantity, phase1: RefrigerantPhase, T1: Quantity, x1?: Quantity, h1: Quantity, phase2: RefrigerantPhase, T2: Quantity, x2?: Quantity, h2: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { refrigerant, phase1, T1, x1, p1, phase2, x2, T2 } }: CallbackData['getSolution']) {
	const refrigerantData = refrigerantDatasets[refrigerant]
	const point1 = phase1 === 'mixture' ? getSaturatedMixturePropertiesFromTemperature(refrigerantData, T1, x1!)! : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, p1!, T1)!
	const point2 = phase2 === 'mixture' ? getSaturatedMixturePropertiesFromPressure(refrigerantData, point1.pressure, x2!)! : getRefrigerantPropertiesFromPressureAndTemperature(refrigerantData, point1.pressure, T2!)!
	return {
		refrigerant,
		p: point1.pressure.setSignificantDigits(2),
		phase1,
		T1: point1.temperature.setDecimals(0),
		x1: point1.vaporFraction?.setDecimals(2),
		h1: point1.enthalpy.setDecimals(0),
		phase2,
		T2: point2.temperature.setDecimals(0),
		x2: point2.vaporFraction?.setDecimals(2),
		h2: point2.enthalpy.setDecimals(0),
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
