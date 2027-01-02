import { randomNumber, randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { PrecisionNumber } from '@step-wise/physics-core'
import { gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'linearInterpolation',
	...createStepExerciseMetadata(['solveLinearEquation', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const type = randomInteger(1, 2)
	const year1 = randomInteger(1950, 1970)
	const year2 = randomInteger(1980, 2000)
	const pop1 = randomInteger(1500, 2500)
	const pop2 = randomInteger(3500, 5500)
	const x = randomNumber(0.1, 0.9)

	if (type === 1) {
		const year = Math.floor(year1 + x * (year2 - year1))
		return { type, year1, year2, pop1, pop2, year }
	}
	const pop = Math.round(pop1 + x * (pop2 - pop1))
	return { type, year1, year2, pop1, pop2, pop }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { type, year1, year2, pop1, pop2, year, pop } = parameters
	let factor, popUnrounded, yearUnrounded
	if (type === 1) {
		factor = (year! - year1) / (year2 - year1)
		popUnrounded = pop1 + factor * (pop2 - pop1)
		pop = Math.round(popUnrounded)
	} else {
		factor = (pop! - pop1) / (pop2 - pop1)
		yearUnrounded = year1 + factor * (year2 - year1)
		year = Math.floor(yearUnrounded)
	}
	const x = new PrecisionNumber({ number: factor, significantDigits: 2 })
	return { type, year1, year2, pop1, pop2, x, year: year!, pop: pop!, yearUnrounded, popUnrounded }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { x: (answer, expected) => gradePrecisionNumber(answer, expected, { absoluteTolerance: 0.005, relativeTolerance: 0.01 }) })
		default: return data.parameters.type === 1 ? gradeFields(data, { pop: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }) }) : gradeFields(data, { year: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
