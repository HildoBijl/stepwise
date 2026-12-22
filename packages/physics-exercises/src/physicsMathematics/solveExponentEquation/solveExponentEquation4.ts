import { type PrecisionNumber, getRandomPrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// a*x^p = b*x^p + c

// Metadata.
const metadata = { skill: 'solveExponentEquation' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { a: PrecisionNumber, b: PrecisionNumber, c: PrecisionNumber, p: PrecisionNumber }
function generateParameters() {
	const x = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, prevent: 1 })
	const p = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: 0 })
	const c = getRandomExponentialPrecisionNumber({ min: 1, max: 100, significantDigits: 2 })
	const cDivPower = c.divide(x.toPower(p))
	const b = getRandomPrecisionNumber({ min: -2, max: 2 }).multiply(cDivPower).setSignificantDigits(2).roundToPrecision()
	const a = b.add(cDivPower).setSignificantDigits(2).roundToPrecision()
	return { a, b, c, p }
}

// Solution.
type ExerciseSolution = { aMinusB: PrecisionNumber, cDivAMinusB: PrecisionNumber, ans: PrecisionNumber }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { a, b, c, p } }: CallbackData['getSolution']) {
	const aMinusB = a.subtract(b, true)
	const cDivAMinusB = c.divide(aMinusB, true)
	const ans = a.subtract(b).divide(c).toPower(p.negate().invert()).setMinimumSignificantDigits(2)
	return { aMinusB, cDivAMinusB, ans }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 2 }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
