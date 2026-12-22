import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { type ExerciseAction, type ExerciseParameters, type ExerciseState, type SoloExerciseInstance, type SoloExerciseReducer, type SoloExerciseReport, getCurrentState } from '@step-wise/exercise-definition'
import { generateRandomExerciseInstance } from '@step-wise/exercise-bundling'

import type { ExerciseAttempt, ExerciseCollection, ExerciseControls, ExerciseUnavailable, ExerciseViewMode } from '../exerciseView/index.ts'
import { useExerciseOperation } from '../session/index.ts'

type LocalAttempt = ExerciseAttempt & SoloExerciseInstance

export type LocalExerciseOptions<TContext> = {
	exercises: ExerciseCollection<TContext>
	context: TContext
	mode: Exclude<ExerciseViewMode, 'inspection'>
	exerciseId?: string
	allowStateOverrides?: boolean
}

export function useLocalExerciseSession<TContext>({ exercises, context, exerciseId, mode, allowStateOverrides = false }: LocalExerciseOptions<TContext>) {
	// Set up memory for the current exercise attempt, and a sequence number to ensure that each attempt has a unique ID.
	const sequence = useRef(0)
	const currentAttempt = useRef<LocalAttempt | undefined>(undefined)
	const [attempt, setAttempt] = useState<LocalAttempt>()

	// Set up the operation runner, which handles the pending operation and any errors that occur during operations.
	const { run, pendingOperation, operationError } = useExerciseOperation()

	// Verify the given exercises.
	const unavailable = getLocalUnavailable(exercises, exerciseId)
	const canStart = unavailable === undefined

	// Handler to start a new exercise attempt, if possible.
	const startNewExercise = () => {
		if (!canStart) return Promise.resolve(false)
		return run('startNewExercise', async signal => {
			const collection = Object.fromEntries(exercises
				.filter(exercise => exerciseId === undefined || exercise.exerciseId === exerciseId)
				.map(exercise => [exercise.exerciseId, exercise.definition]))
			const generated = await generateRandomExerciseInstance(collection, 'solo', mode === 'example', context)
			signal.throwIfAborted()
			if (generated.mode !== 'solo') throw new Error('Expected a solo exercise attempt.')
			const next = { ...generated, id: ++sequence.current }
			currentAttempt.current = next
			setAttempt(next)
		})
	}

	// Start a new exercise attempt when the session is first created, if possible.
	const startInitialAttempt = useEffectEvent(() => {
		if (!currentAttempt.current) void startNewExercise()
	})
	useEffect(() => {
		if (canStart) startInitialAttempt()
	}, [canStart])

	// Based on the exercise definition, set up the controls for the local exercise session.
	const registration = exercises.find(exercise => exercise.exerciseId === attempt?.exerciseId)
	const reducer: SoloExerciseReducer<ExerciseAction, ExerciseState, ExerciseParameters, SoloExerciseReport, TContext> | undefined = registration?.definition.processSoloAction
	const controls: ExerciseControls = {
		startNewExercise: attempt && startNewExercise,

		submitAction: attempt && reducer ? action => {
			const current = currentAttempt.current
			if (current?.id !== attempt.id) return Promise.resolve(false)
			return run('submitAction', async signal => {
				const state = getCurrentState(current)
				const result = await reducer({ parameters: current.parameters, state, action, context })
				signal.throwIfAborted()
				const next = { ...current, history: [...current.history, { ...result, action }] }
				currentAttempt.current = next
				setAttempt(next)
			})
		} : undefined,

		overrideState: attempt && allowStateOverrides ? (state, { retainHistory, action } = {}) => {
			const current = currentAttempt.current
			if (current?.id !== attempt.id) return Promise.resolve(false)
			if (action && !reducer) return Promise.resolve(false)
			return run(action ? 'submitAction' : 'overrideState', async signal => {
				if (retainHistory !== undefined && (!Number.isSafeInteger(retainHistory) || retainHistory < 0 || retainHistory > current.history.length)) throw new RangeError('Invalid retained history length.')
				const initialState = retainHistory === undefined ? state : current.initialState
				const history = retainHistory === undefined ? [] : [...current.history.slice(0, retainHistory), { action: { type: 'overrideState' } as const, state }]
				if (action && reducer) {
					const result = await reducer({ parameters: current.parameters, state, action, context })
					history.push({ ...result, action })
				}
				signal.throwIfAborted()
				const next = { ...current, id: retainHistory === undefined ? ++sequence.current : current.id, initialState, history }
				currentAttempt.current = next
				setAttempt(next)
			})
		} : undefined,
	}

	// Return all data and controls for the local exercise session.
	return { attempt, controls, startNewExercise, unavailable, pendingOperation, operationError }
}

// Determine whether a local exercise session can be started, and if not, why.
function getLocalUnavailable<TContext>(exercises: ExerciseCollection<TContext>, exerciseId?: string): ExerciseUnavailable | undefined {
	if (exercises.length === 0) return { reason: 'emptyCollection' }
	if (exerciseId === undefined) return exercises.some(exercise => exercise.definition.processSoloAction) ? undefined : { reason: 'noLocalExercises' }
	const registration = exercises.find(exercise => exercise.exerciseId === exerciseId)
	if (!registration) return { reason: 'missingRegistration', exerciseId }
	if (!registration.definition.processSoloAction) return { reason: 'unsupportedLocalExercise', exerciseId }
	return undefined
}
