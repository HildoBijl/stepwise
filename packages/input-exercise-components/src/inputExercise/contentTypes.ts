import type { InputExerciseInput, InputExerciseReport } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

// Props given to the problem and worked solution components.
export type ExerciseProblemProps<TParameters> = { parameters: TParameters }
export type ExerciseSolutionProps<TParameters, TSolution> = { parameters: TParameters, solution: TSolution | undefined }

// Data passed to exercise-specific feedback checks.
export type ExerciseFeedbackData<TParameters, TSolution> = {
	parameters: TParameters
	inputValues: InputValueMap
	input: InputExerciseInput
	solution: TSolution
	report: InputExerciseReport | undefined
	correct: boolean | undefined
}

// Exercises with a solution only call feedback checks when that solution has loaded.
export type ExerciseFeedbackSolution<TDefinition, TSolution> =
	TDefinition extends { getSolution: (...args: never[]) => unknown } ? TSolution :
	TDefinition extends { getSolution?: undefined } ? undefined :
	TSolution | undefined
