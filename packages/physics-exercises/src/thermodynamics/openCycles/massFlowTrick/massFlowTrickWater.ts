import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'massFlowTrick' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { q: Quantity, Qdot: Quantity }
function generateParameters() {
	const q = getRandomQuantity({ min: 150, max: 250, unit: 'kJ/kg', decimals: -1 }).setDecimals(0)
	const mdot = getRandomQuantity({ min: 0.2, max: 1, unit: 'kg/s', significantDigits: 2 })
	const Qdot = mdot.multiply(q).setUnit('kW').roundToPrecision()
	return { q, Qdot }
}

// Solution.
type ExerciseSolution = { qs: Quantity, Qdots: Quantity, mdot: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { q, Qdot } }: CallbackData['getSolution']) {
	const qs = q.simplify()
	const Qdots = Qdot.simplify()
	const mdot = Qdots.divide(qs).setUnit('kg/s')
	return { qs, Qdots, mdot }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		mdot: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
