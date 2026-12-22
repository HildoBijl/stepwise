import { type PrecisionNumber, getRandomPrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// a + b*x^p = c

// Metadata.
const metadata = { skill: 'solveExponentEquation' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { a: PrecisionNumber, b: PrecisionNumber, p: PrecisionNumber, c: PrecisionNumber }
function generateParameters() {
	const a = getRandomPrecisionNumber({ min: -20, max: 20, significantDigits: 2, prevent: 0 })
	const c = getRandomPrecisionNumber({ min: -20, max: 20, significantDigits: 2, prevent: [0, a.number] })
	const x = getRandomExponentialPrecisionNumber({ min: 0.2, max: 40, prevent: 1 })
	const p = getRandomPrecisionNumber({ min: -3, max: 3, significantDigits: 2, prevent: 0 })
	const b = c.subtract(a).divide(x.toPower(p)).setSignificantDigits(2).roundToPrecision()
	return { a, b, p, c }
}

// Solution.
type ExerciseSolution = { cMinusA: PrecisionNumber, cMinusADivB: PrecisionNumber, ans: PrecisionNumber }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { a, b, p, c } }: CallbackData['getSolution']) {
	const cMinusA = c.subtract(a, true)
	const cMinusADivB = cMinusA.divide(b, true)
	const ans = cMinusADivB.toPower(p.invert())
	return { cMinusA, cMinusADivB, ans }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 2 }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
