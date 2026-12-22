import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { and } from '@step-wise/skill-setup'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { setup: and('calculateWithSpecificQuantities', 'massFlowTrick') } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { rho: Quantity, mdot: Quantity }
function generateParameters() {
	const rho = getRandomQuantity({ min: 0.35, max: 0.6, unit: 'kg/m^3', significantDigits: 2 })
	const mdot = getRandomQuantity({ min: 20, max: 80, unit: 'kg/s', significantDigits: 2 })
	return { rho, mdot }
}

// Solution.
type ExerciseSolution = { v: Quantity, Vdot: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { rho, mdot } }: CallbackData['getSolution']) {
	const v = rho.invert()
	const Vdot = mdot.multiply(v).setUnit('m^3/s')
	return { v, Vdot }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		Vdot: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
