import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'massFlowTrick' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { mdot: Quantity, P: Quantity }
function generateParameters() {
	const wt = getRandomQuantity({ min: 200, max: 360, unit: 'kJ/kg', decimals: -1 }).setDecimals(0)
	const mdot = getRandomQuantity({ min: 20, max: 100, unit: 'g/s', significantDigits: 2 })
	const P = mdot.multiply(wt).setUnit('kW').roundToPrecision()
	return { mdot, P }
}

// Solution.
type ExerciseSolution = { mdots: Quantity, Ps: Quantity, wt: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { mdot, P } }: CallbackData['getSolution']) {
	const mdots = mdot.simplify()
	const Ps = P.simplify()
	const wt = P.divide(mdot).setUnit('J/kg')
	return { mdots, Ps, wt }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		wt: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
