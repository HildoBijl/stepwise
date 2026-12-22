import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'massFlowTrick' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const q = getRandomQuantity({ min: 150, max: 250, unit: 'kJ/kg', decimals: -1 }).setDecimals(0)
	const mdot = getRandomQuantity({ min: 0.2, max: 1, unit: 'kg/s', significantDigits: 2 })
	const Qdot = mdot.multiply(q).setUnit('kW').roundToPrecision()
	return { q, Qdot }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { q, Qdot } }: GetSolutionData<ExerciseParameters>) {
	const qs = q.simplify()
	const Qdots = Qdot.simplify()
	const mdot = Qdots.divide(qs).setUnit('kg/s')
	return { qs, Qdots, mdot }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		mdot: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
