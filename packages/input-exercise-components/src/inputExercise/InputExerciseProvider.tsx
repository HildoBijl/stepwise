import { type PropsWithChildren, createContext, useContext, useMemo } from 'react'

import { useExercise } from '@step-wise/exercise-manager'
import { type TranslationScope, TranslationArea, useTranslationScope } from '@step-wise/i18n'
import type { InputExerciseParameters, InputExerciseSolution } from '@step-wise/input-exercises'

import { type SolutionLoader, type SolutionLoaderOptions, useSolutionLoader } from './useSolutionLoader.ts'

// The input provided to the input exercise component from outside.
export type InputExerciseOptions = {
	allowInsertSolution?: boolean
	sharedFeedbackGroup?: readonly string[]
}

// Input: The properties needed to be passed on to the InputExerciseProvider.
type InputExerciseProviderProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = PropsWithChildren<InputExerciseOptions & SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext>>

// Output: The value that will be provided by the InputExerciseProvider.
type InputExerciseData = {
	canSubmit: boolean
	canInsertSolution: boolean
	loadSolution: SolutionLoader | undefined
	translationScope?: TranslationScope
	sharedFeedbackGroup?: readonly string[] | undefined
}

// Set up the context and a hook that can access it.
const InputExerciseContext = createContext<InputExerciseData>({ canSubmit: false, canInsertSolution: false, loadSolution: undefined })
export function useInputExerciseData(): InputExerciseData {
	return useContext(InputExerciseContext)
}

// The provider that determines and provides the respective data.
export function InputExerciseProvider<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, inputDependency, context, allowInsertSolution = false, sharedFeedbackGroup, children }: InputExerciseProviderProps<TParameters, TSolution, TDependency, TContext>) {
	// Load in general exercise data.
	const { attempt, state, mode, participantId, controls } = useExercise()
	const translationScope = useTranslationScope()

	// Determine which buttons should be available.
	const canSubmit = Boolean(controls.submitAction && (attempt.mode === 'solo' || participantId !== undefined) && !state.done && mode !== 'inspection')
	const canInsertSolution = allowInsertSolution && canSubmit && attempt.mode === 'solo'

	const loadSolution = useSolutionLoader({ definition, parameters, inputDependency, context })

	// Bundle it all in a context value.
	const value = useMemo(() => ({ canSubmit, canInsertSolution, loadSolution, translationScope, sharedFeedbackGroup }), [canSubmit, canInsertSolution, loadSolution, translationScope, sharedFeedbackGroup])
	return <InputExerciseContext value={value}>{children}</InputExerciseContext>
}

export function ExerciseTranslationArea({ name, children }: PropsWithChildren<{ name: string }>) {
	const { catalog } = useTranslationScope()
	return catalog ? <TranslationArea name={name}>{children}</TranslationArea> : children
}
