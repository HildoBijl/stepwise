import { randomInteger, repeatUntilDefined } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { PrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'enterFloat',
} satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { x: PrecisionNumber }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return repeatUntilDefined(() => {
		const x = getRandomExponentialPrecisionNumber({ min: example ? 1e-4 : 1e-8, max: example ? 1e5 : 1e9, randomSign: true, significantDigits: randomInteger(2, example ? 2 : 4) })
		if (x.getDisplayPower() !== 0) return { x }
	})
}

// Solution.
type ExerciseSolution = { ans: PrecisionNumber }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { x } }: CallbackData['getSolution']) {
	return { ans: x }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 0, checkPower: true }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
