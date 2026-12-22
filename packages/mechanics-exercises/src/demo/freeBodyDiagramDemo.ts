import { createForce, createMoment } from '@step-wise/engineering-mechanics'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

import { mechanicsExerciseBuilders } from '#mechanicsExerciseBuilding'

// Metadata.
const metadata = {} satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { points: [[number, number], [number, number]] }
function generateParameters(): ExerciseParameters {
	return { points: [[115, 150], [365, 150]] }
}

// Solution.
function getSolution({ parameters: { points } }: GetSolutionData<ExerciseParameters>) {
	return { loads: [
		createForce({ position: points[0], angle: -Math.PI / 2, applicationPointAt: 'start' }),
		createMoment({ position: points[1], clockwise: true }),
	] }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	const { points } = data.parameters
	return gradeFields(data, {
		loads: (answer, expected) => gradeFreeBodyDiagram(answer, expected, {
			force: { direction: 'equal' },
			moment: { direction: 'equal' },
			namedPoints: [{ name: 'A', position: points[0] }, { name: 'B', position: points[1] }],
		}),
	})
}

// Build.
export default mechanicsExerciseBuilders.freeBodyDiagram.buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
