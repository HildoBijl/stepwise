import type { InputExerciseParameters, InputExerciseSolution, MonoExercise as MonoExerciseDefinition } from '@step-wise/input-exercises'

import { type MonoExerciseContent, MonoExercise } from './MonoExercise.tsx'

// The utility function that creates a React component for a mono exercise, given its definition and content.
export function createMonoExerciseComponent<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>(
	definition: MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext>,
	content: MonoExerciseContent<NoInfer<TParameters>, NoInfer<TSolution>>,
) {
	return function MonoExerciseComponent() {
		return <MonoExercise definition={definition} {...content} />
	}
}
