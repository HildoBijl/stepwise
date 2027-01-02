import { degreesToRadians, randomInteger } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { createForce, createMoment } from '@step-wise/engineering-mechanics'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

const { buildStepExercise } = mechanicsExerciseBuilders.freeBodyDiagram

// Metadata.
const metadata = {
	version: 2,
	skill: 'schematizeSupport',
	...createStepExerciseMetadata([undefined, undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	return {
		wallRotation: randomInteger(0, 11) * 30,
		beamRotation: randomInteger(-1, 1) * 30,
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { wallRotation, beamRotation } = parameters
	const A = Vector.zero
	return {
		...parameters,
		points: [A],
		loads: [
			createForce({ position: A, angle: -degreesToRadians(wallRotation) }),
			createMoment({ position: A, clockwise: true, openingDirection: -degreesToRadians(wallRotation + beamRotation) }),
		],
		forcePerpendicular: 0,
		forceParallel: 3,
		moment: 0,
	}
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { forcePerpendicular: gradeMultipleChoice })
		case 2: return gradeFields(data, { forceParallel: gradeMultipleChoice })
		case 3: return gradeFields(data, { moment: gradeMultipleChoice })
		default: return gradeFields(data, { loads: (answer, expected) => gradeFreeBodyDiagram(answer, expected, { reactionLoads: 'all' }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
