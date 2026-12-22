import { sample } from '@step-wise/js-utils'
import { Unit } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeUnit } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'enterUnit' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	return {
		unit: sample([
			new Unit('degC'),
			new Unit('mum'),
			new Unit('Ohm'),
			new Unit('kg * m / s^2'),
			new Unit('N / mm^2'),
			new Unit('kJ / kg * K'),
			new Unit('m^3 / kg * s^2'),
		]),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { unit } }: GetSolutionData<ExerciseParameters>) {
	return { ans: unit }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeUnit(answer, expected, { target: 'unchanged', combine: false, sort: false }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
