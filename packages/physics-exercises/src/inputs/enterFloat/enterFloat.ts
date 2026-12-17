import { randomInteger } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { PrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'enterFloat',
	comparisons: {
		ans: { significantDigitTolerance: 0, checkPower: true },
	},
} satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { x: PrecisionNumber }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	for (let attempt = 0; attempt < 100; attempt++) {
		const x = getRandomExponentialPrecisionNumber({ min: example ? 1e-4 : 1e-8, max: example ? 1e5 : 1e9, randomSign: true, significantDigits: randomInteger(2, example ? 2 : 4) })
		if (x.getDisplayPower() !== 0) return { x }
	}
	throw new Error('Failed to generate a number with a nonzero display power after 100 attempts.')
}

// Solution.
type ExerciseSolution = { ans: PrecisionNumber }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { x } }: CallbackData['getSolution']) {
	return { ans: x }
}

// Grading.
function checkInput(data: CallbackData['checkInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => {
			if (!(answer instanceof PrecisionNumber)) throw new TypeError('Expected a precision number for ans.')
			return { correct: expected.equals(answer, metadata.comparisons.ans) }
		},
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({
	metadata,
	generateParameters,
	getSolution,
	checkInput,
})
