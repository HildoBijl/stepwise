import type { ExerciseParameters } from '@step-wise/exercise-definition'
import type { ExerciseView } from '@step-wise/exercise-manager'
import type { InputExerciseAction, InputExerciseParameters, InputExerciseReport, InputExerciseSolution, MonoExercise as MonoExerciseDefinition, MonoExerciseState } from '@step-wise/input-exercises'

import type { ExerciseSolutionValue } from '../inputExercise/index.ts'

import type { MonoExerciseContent } from './types.ts'
import { MonoExercise } from './MonoExercise.tsx'

// The utility function that creates a React component for a mono exercise, given its definition and content.
export function createMonoExerciseComponent<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition>(
	definition: MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext> & TDefinition,
	content: MonoExerciseContent<NoInfer<TParameters>, NoInfer<TSolution>, ExerciseSolutionValue<NoInfer<TDefinition>, NoInfer<TSolution>>>,
) {
	return function MonoExerciseComponent(_props: ExerciseView<InputExerciseAction, MonoExerciseState, ExerciseParameters, InputExerciseReport, TContext>) {
		return <MonoExercise<TParameters, TSolution, TDependency, TContext, TDefinition> definition={definition} {...content} />
	}
}
