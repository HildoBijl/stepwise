import type { ExerciseParameters } from '@step-wise/exercise-definition'
import type { ExerciseView } from '@step-wise/exercise-manager'
import type { InputExerciseAction, InputExerciseParameters, InputExerciseReport, InputExerciseSolution, StepExercise as StepExerciseDefinition, StepExerciseState } from '@step-wise/input-exercises'

import type { ExerciseFeedbackSolution } from '../inputExercise/index.ts'

import type { StepExerciseContent } from './types.ts'
import { StepExercise } from './StepExercise.tsx'

// The utility function that creates a React component for a step exercise, given its definition and content.
export function createStepExerciseComponent<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition>(
	definition: StepExerciseDefinition<TParameters, TSolution, TDependency, TContext> & TDefinition,
	content: StepExerciseContent<NoInfer<TParameters>, NoInfer<TSolution>, ExerciseFeedbackSolution<NoInfer<TDefinition>, NoInfer<TSolution>>>,
) {
	if (content.steps.length !== definition.metadata.steps.length) throw new Error('The step exercise content must match its definition.')
	return function StepExerciseComponent(_props: ExerciseView<InputExerciseAction, StepExerciseState, ExerciseParameters, InputExerciseReport, TContext>) {
		return <StepExercise<TParameters, TSolution, TDependency, TContext, TDefinition> definition={definition} {...content} />
	}
}
