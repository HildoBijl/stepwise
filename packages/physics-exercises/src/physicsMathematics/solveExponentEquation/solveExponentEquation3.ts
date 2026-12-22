import { getRandomPrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// a*x^c = b*x^d

// Metadata.
const metadata = { skill: 'solveExponentEquation' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const x = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, prevent: 1 })
	const a = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, significantDigits: 2 })
	const c = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: 0 })
	const d = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: [0, c.number] })
	const b = a.multiply(x.toPower(c.subtract(d))).setSignificantDigits(2).roundToPrecision()
	return { a, b, c, d }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { a, b, c, d } }: GetSolutionData<ExerciseParameters>) {
	const power = c.subtract(d, true)
	const bDivA = b.divide(a, true)
	const ans = b.divide(a).toPower(c.subtract(d).invert())
	return { power, bDivA, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 2 }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
