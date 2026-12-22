import { type PrecisionNumber, getRandomPrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// a/x^p = b/c^p (=fraction)

// Metadata.
const metadata = { skill: 'solveExponentEquation' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { a: PrecisionNumber, b: PrecisionNumber, c: PrecisionNumber, p: PrecisionNumber }
function generateParameters() {
	const fraction = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10 })
	const p = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: 0 })
	const x = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, prevent: 1 })
	const c = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, significantDigits: 2 })
	const a = fraction.multiply(x.toPower(p)).setSignificantDigits(2).roundToPrecision()
	const b = fraction.multiply(c.toPower(p)).setSignificantDigits(2).roundToPrecision()
	return { a, b, c, p }
}

// Solution.
type ExerciseSolution = { aDivB: PrecisionNumber, aDivBTimesCToP: PrecisionNumber, ans: PrecisionNumber }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { a, b, c, p } }: CallbackData['getSolution']) {
	const aDivB = a.divide(b, true)
	const aDivBTimesCToP = aDivB.multiply(c.toPower(p))
	const ans = a.divide(b).toPower(p.invert()).multiply(c).setMinimumSignificantDigits(2)
	return { aDivB, aDivBTimesCToP, ans }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 2 }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
