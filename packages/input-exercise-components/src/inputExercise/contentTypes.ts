import type { InputExerciseInput, InputExerciseReport } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

// Props given to the problem and worked solution components.
export type ExerciseContentProps<TParameters, TSolution> = { parameters: TParameters, solution: TSolution }

// Data passed to exercise-specific feedback checks.
export type ExerciseFeedbackData<TParameters, TSolution> = {
	parameters: TParameters
	inputValues: InputValueMap
	input: InputExerciseInput
	solution: TSolution
	report: InputExerciseReport | undefined
	correct: boolean | undefined
}

// Exercises with a solution render their contents and call feedback checks only after it has loaded.
export type ExerciseSolutionValue<TDefinition, TSolution> =
	TDefinition extends { getSolution: (...args: never[]) => unknown } ? TSolution :
	TDefinition extends { getSolution?: undefined } ? undefined :
	TSolution | undefined
