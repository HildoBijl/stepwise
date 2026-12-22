import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'calculateWithSpecificQuantities' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const wt = getRandomQuantity({ min: 600, max: 1200, unit: 'kJ/kg', decimals: -1 }).setDecimals(0)
	const m = getRandomQuantity({ min: 2, max: 10, unit: 'Mg', significantDigits: 2 })
	return { wt, m }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { wt, m } }: GetSolutionData<ExerciseParameters>) {
	const wts = wt.simplify()
	const ms = m.simplify()
	const Wt = wts.multiply(ms).setUnit('J')
	return { wts, ms, Wt }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		Wt: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
