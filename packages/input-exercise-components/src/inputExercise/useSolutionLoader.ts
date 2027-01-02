import { useMemo } from 'react'

import type { ExerciseMetadata } from '@step-wise/exercise-definition'
import { type InputExerciseParameters, type InputExerciseSolution, type InputExerciseSpec, type InputExerciseValueOperations, computeSolution, computeStaticSolution } from '@step-wise/input-exercises'

// Input: data needed to set up the solution loader function.
export type SolutionLoaderOptions<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = {
	definition: SolutionDefinition<TParameters, TSolution, TDependency, TContext>
	storedDependency: unknown
	parameters: TParameters
	context: TContext
}
type SolutionDefinition<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = Pick<InputExerciseSpec<ExerciseMetadata, TParameters, TSolution, TDependency, TContext>, 'getStaticSolution' | 'getSolution' | 'updateInputDependency'> & { valueOperations: InputExerciseValueOperations }

// Output: the cached result of loading a solution.
type SolutionLoadResult<TSolution> = { status: 'unavailable' } | { status: 'ready', solution: TSolution } | { status: 'error', error: unknown }
export type SolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = {
	load: () => Promise<TSolution | undefined>
	loadResult: () => SolutionLoadResult<TSolution> | Promise<SolutionLoadResult<TSolution>>
}
export type DependencySolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = (storedDependency: unknown) => Promise<TSolution | undefined>

// Create a loader for the solution. Share pending requests and completed results across all consumers.
function createSolutionLoader<TSolution extends InputExerciseSolution>(load: () => TSolution | undefined | Promise<TSolution | undefined>): SolutionLoader<TSolution> {
	// Set up memory.
	let request: SolutionLoadResult<TSolution> | Promise<SolutionLoadResult<TSolution>> | undefined
	const storeSolution = (solution: TSolution | undefined): SolutionLoadResult<TSolution> => request = solution === undefined ? { status: 'unavailable' } : { status: 'ready', solution }
	const storeError = (error: unknown): SolutionLoadResult<TSolution> => request = { status: 'error', error }

	// Set up a handler that loads the solution. On a synchronous getSolution function, return it instantly.
	const loadResult = (): SolutionLoadResult<TSolution> | Promise<SolutionLoadResult<TSolution>> => {
		if (request) return request
		try {
			const solution = load()
			return solution instanceof Promise ? request = solution.then(storeSolution, storeError) : storeSolution(solution)
		} catch (error) {
			return storeError(error)
		}
	}

	// Return handler functions.
	return {
		load: async () => {
			const result = await loadResult()
			if (result.status === 'error') throw result.error
			return result.status === 'ready' ? result.solution : undefined
		},
		loadResult,
	}
}

// Cache solutions for the current exercise, including dependencies from earlier submissions.
export function useSolutionLoader<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, storedDependency, context }: SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext>) {
	// Set up a loader that loads the solution given an input dependency.
	const getLoaderForDependency = useMemo(() => {
		if (!definition.getSolution) return undefined

		// Set up memory for the static solution and requests for the full solution.
		const staticLoader = createSolutionLoader(() => computeStaticSolution(definition, parameters, context))
		const requests = new Map<string | undefined, SolutionLoader<TSolution>>()

		// Retrieve the shared solution loader for a given dependency.
		return (dependency: unknown): SolutionLoader<TSolution> => {
			// If this has been requested before, return the cached loader.
			const key = JSON.stringify(dependency)
			const existing = requests.get(key)
			if (existing) return existing

			// Load the static solution, and then request the full solution when needed.
			const request = createSolutionLoader(() => {
				const loadDynamicSolution = (result: SolutionLoadResult<Partial<TSolution>>) => {
					if (result.status === 'error') throw result.error
					const staticSolution = result.status === 'ready' ? result.solution : {}
					const inputDependency = dependency === undefined ? undefined : definition.valueOperations.deserialize(dependency) as TDependency
					return computeSolution(definition, parameters, inputDependency, staticSolution, context)
				}
				const result = staticLoader.loadResult()
				return result instanceof Promise ? result.then(loadDynamicSolution) : loadDynamicSolution(result)
			})

			// Remember the request that was made.
			requests.set(key, request)
			return request
		}
	}, [definition, parameters, context])

	// Expose the current solution loader and a function for requesting historical solutions.
	const solutionLoader = useMemo(() => getLoaderForDependency?.(storedDependency), [getLoaderForDependency, storedDependency])
	const loadSolutionForDependency = useMemo((): DependencySolutionLoader<TSolution> | undefined => getLoaderForDependency && (dependency => getLoaderForDependency(dependency).load()), [getLoaderForDependency])

	// Return the respective loaders.
	return { solutionLoader, loadSolutionForDependency }
}
