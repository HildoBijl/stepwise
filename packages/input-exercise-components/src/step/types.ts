import type { ComponentType } from 'react'

import type { InputExerciseParameters, InputExerciseSolution, StepExercise as StepExerciseDefinition } from '@step-wise/input-exercises'

import type { FeedbackCheckData, FeedbackOptions, SubfieldFeedbackData } from '../feedback/types.ts'
import type { ExerciseFeedbackData, ExerciseFeedbackSolution, ExerciseProblemProps, ExerciseSolutionProps } from '../inputExercise/index.ts'

export type StepFeedbackData<TParameters, TSolution> = ExerciseFeedbackData<TParameters, TSolution> & { step: number }

// Derive types of front-end components and functions based on the exercise's definition.
export type StepExerciseComponentData<TDefinition> = TDefinition extends StepExerciseDefinition<infer TParameters, infer TSolution, infer _TDependency, infer _TContext> ? {
	Problem: ExerciseProblemProps<TParameters>
	Solution: ExerciseSolutionProps<TParameters, TSolution>
	feedbackCheck: FeedbackCheckData<StepFeedbackData<TParameters, ExerciseFeedbackSolution<TDefinition, TSolution>>>
	subfieldFeedback: SubfieldFeedbackData<StepFeedbackData<TParameters, ExerciseFeedbackSolution<TDefinition, TSolution>>>
} : never

// Define the parameters that are needed to render a step exercise.
export type StepExerciseContent<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TFeedbackSolution = TSolution | undefined> = {
	Problem: ComponentType<ExerciseProblemProps<TParameters>>
	steps: readonly {
		Problem: ComponentType<ExerciseProblemProps<TParameters>>
		Solution: ComponentType<ExerciseSolutionProps<TParameters, TSolution>>
	}[]
	feedback?: FeedbackOptions<StepFeedbackData<TParameters, TFeedbackSolution>>
}
