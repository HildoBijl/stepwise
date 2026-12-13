import { type PropsWithChildren, createContext, useMemo } from 'react'

import { type InputExerciseMetadata, type InputExerciseParameters, type InputExerciseSolution, type InputExerciseSpec, resolveSolution, resolveStaticSolution } from '@step-wise/input-exercises'

// The type of the solution definition.
type SolutionDefinition<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = Pick<InputExerciseSpec<InputExerciseMetadata, TParameters, TSolution, TDependency, TContext>, 'getStaticSolution' | 'getSolution' | 'updateInputDependency'>

// The input props for the solution provider.
type SolutionProviderProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = PropsWithChildren<{
	definition: SolutionDefinition<TParameters, TSolution, TDependency, TContext>
	parameters: TParameters
	inputDependency: TDependency | undefined
	context: TContext
}>

// The context that provides the solution loading function.
export const SolutionContext = createContext<(() => Promise<InputExerciseSolution | undefined>) | undefined>(undefined)

// The provider for the solution object.
export function SolutionProvider<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, inputDependency, context, children }: SolutionProviderProps<TParameters, TSolution, TDependency, TContext>) {
	// Calculate the static solution.
	const loadStaticSolution = useMemo(() => {
		let request: Promise<Partial<TSolution>> | undefined
		return () => request ??= resolveStaticSolution(definition, parameters, context)
	}, [definition, parameters, context])

	// Expand to the full solution.
	const loadSolution = useMemo(() => {
		if (!definition.getSolution) return undefined
		let request: Promise<TSolution | undefined> | undefined
		return () => request ??= loadStaticSolution().then(staticSolution => resolveSolution(definition, parameters, inputDependency, staticSolution, context))
	}, [definition, parameters, inputDependency, context, loadStaticSolution])

	// Provide the solution loading function to the context.
	return <SolutionContext value={loadSolution}>{children}</SolutionContext>
}
