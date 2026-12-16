import { createContext, useContext } from 'react'

// Context for the exercise renderers that still use the legacy authoring API.
export const ExerciseContext = createContext({})

export function useExerciseData() {
	return useContext(ExerciseContext)
}
