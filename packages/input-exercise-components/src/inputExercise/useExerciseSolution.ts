import { useEffect, useSyncExternalStore } from 'react'

import type { InputExerciseSolution } from '@step-wise/input-exercises'

import { useInputExerciseData } from './InputExerciseProvider.tsx'
import type { ExerciseSolution } from './useSolutionLoader.ts'

export type { ExerciseSolution } from './useSolutionLoader.ts'

const unavailable: ExerciseSolution<InputExerciseSolution> = { status: 'unavailable' }
const getUnavailable = () => unavailable
const subscribeUnavailable = () => () => {}

// Read the current solution directly from the shared cache, starting the request only if enabled.
export function useExerciseSolution<TSolution extends InputExerciseSolution = InputExerciseSolution>(enabled = true): ExerciseSolution<TSolution> {
	const { solutionLoader } = useInputExerciseData()
	const loader = enabled ? solutionLoader : undefined
	const getSnapshot = loader?.getSnapshot ?? getUnavailable
	const result = useSyncExternalStore(loader?.subscribe ?? subscribeUnavailable, getSnapshot, getSnapshot)

	// The loader publishes both successful solutions and errors to all its consumers.
	useEffect(() => {
		if (loader) void loader.load().catch(() => {})
	}, [loader])
	return result as ExerciseSolution<TSolution>
}
