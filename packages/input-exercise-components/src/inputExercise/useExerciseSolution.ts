import type { InputExerciseSolution } from '@step-wise/input-exercises'

import { useInputExerciseData } from './InputExerciseProvider.tsx'

// Read the resolved solution from the exercise context.
export function useExerciseSolution<TSolution extends InputExerciseSolution = InputExerciseSolution>(): TSolution | undefined {
	return useInputExerciseData().solution as TSolution | undefined
}
