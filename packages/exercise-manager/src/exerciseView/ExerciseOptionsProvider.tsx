import { type PropsWithChildren, createContext, useContext, useMemo } from 'react'

export type ExerciseOptions = {
	teacherMode: boolean
	strictChecks: boolean
}

const ExerciseOptionsContext = createContext<ExerciseOptions>({ teacherMode: false, strictChecks: false })

// Let the host configure options shared by exercise renderers.
export function ExerciseOptionsProvider({ teacherMode = false, strictChecks = false, children }: PropsWithChildren<Partial<ExerciseOptions>>) {
	const value = useMemo(() => ({ teacherMode, strictChecks }), [teacherMode, strictChecks])
	return <ExerciseOptionsContext value={value}>{children}</ExerciseOptionsContext>
}

export function useExerciseOptions(): ExerciseOptions {
	return useContext(ExerciseOptionsContext)
}
