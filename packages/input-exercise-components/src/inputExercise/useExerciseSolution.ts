import { useEffect, useState } from 'react'

import type { InputExerciseSolution } from '@step-wise/input-exercises'

import { useInputExerciseData } from './InputExerciseProvider.tsx'

// Output: The type of the (potentially resolved) solution that comes out of the hook.
type ResolvedSolution<TSolution> = { status: 'unavailable' } | { status: 'ready', solution: TSolution } | { status: 'error', error: unknown }
export type ExerciseSolution<TSolution> = ResolvedSolution<TSolution> | { status: 'loading' }

// The hook that provides the solution for the current exercise, if available. It uses the loadSolution function from the input exercise context.
export function useExerciseSolution<TSolution extends InputExerciseSolution = InputExerciseSolution>(enabled = true): ExerciseSolution<TSolution> {
	// Get the solution loading function from the context, and set up state to track the resolved solution.
	const { loadSolution } = useInputExerciseData()
	const [resolved, setResolved] = useState<{ load: typeof loadSolution, result: ResolvedSolution<InputExerciseSolution> }>()

	// When the solution is enabled and the load function is available, load the solution and update the state accordingly.
	useEffect(() => {
		if (!enabled || !loadSolution) return
		let active = true
		void loadSolution().then(
			solution => {
				if (active) setResolved({ load: loadSolution, result: solution ? { status: 'ready', solution } : { status: 'unavailable' } })
			},
			error => {
				if (active) setResolved({ load: loadSolution, result: { status: 'error', error } })
			},
		)
		return () => { active = false }
	}, [enabled, loadSolution])

	// Return the resolved solution if it is available, or the loading state if it is not.
	if (!enabled || !loadSolution) return { status: 'unavailable' }
	if (resolved?.load === loadSolution) return resolved.result as ResolvedSolution<TSolution>
	return { status: 'loading' }
}
