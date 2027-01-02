import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters, getSolution as getSolutionPrevious } from '../calculateEntropyChange/calculateEntropyChangeIsotherm.ts'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateMissedWork',
	...createStepExerciseMetadata(['calculateEntropyChange', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const solution = getSolutionPrevious(parameters)
	const Wm = solution.dS.multiply(solution.Tc).setUnit('J')
	return { ...parameters, ...solution, Wm }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { dS: gradeCalculatedQuantity })
		default: return gradeFields(data, { Wm: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
