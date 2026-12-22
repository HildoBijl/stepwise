import { FormControl, MenuItem, Select } from '@mui/material'

import { type ExerciseAction, type ExerciseReducerResult, getCurrentState } from '@step-wise/exercise-definition'
import { type ExerciseAttempt, type ExerciseCollection } from '@step-wise/exercise-manager'
import { type StepExerciseState, getCurrentStep, isStepExercise } from '@step-wise/input-exercises'

import { getTryStepLabel, messages, useExampleStepLabel } from '../presentation/index.ts'

export type SelectExampleStepAction = { type: 'selectExampleStep', step: number }

// Only local example sessions accept direct navigation between steps.
export function processStepExerciseExampleAction<TContext>({ attempt, action }: { attempt: ExerciseAttempt, action: ExerciseAction }, exercises: ExerciseCollection<TContext>): ExerciseReducerResult<StepExerciseState> | undefined {
	if (action.type !== 'selectExampleStep') return undefined
	const definition = exercises.find(exercise => exercise.exerciseId === attempt.exerciseId)?.definition
	if (!definition || !isStepExercise(definition) || !Number.isInteger(action.step) || typeof action.step !== 'number' || action.step < 0 || action.step > definition.metadata.steps.length) {
		throw new Error('Invalid example step selection.')
	}
	if (attempt.mode !== 'solo') throw new Error('Example steps can only be selected in a solo attempt.')
	if (action.step === 0) return { state: {} }
	const step = action.step
	const previous = getCurrentState(attempt) as StepExerciseState

	// Restore the dependency from before the selected step, excluding work from later steps.
	let inputDependency = (attempt.initialState as StepExerciseState).inputDependency
	let before = attempt.initialState as StepExerciseState
	for (const event of attempt.history) {
		const after = event.state as StepExerciseState
		if (event.action.type === 'selectExampleStep' ? getCurrentStep(after) <= step : getCurrentStep(before) < step) inputDependency = after.inputDependency
		before = after
	}
	const steps = 'split' in previous ? Object.fromEntries(definition.metadata.steps.slice(0, step - 1).map((_, index) => [index + 1, previous[`${index + 1}`] ?? {}])) : {}
	return { state: { ...(inputDependency === undefined ? {} : { inputDependency }), ...steps, split: true, step, [step]: {} } }
}

// Select drop-down allowing users to select their step in example exercises.
export function ExampleStepSelect({ step, count, pending, select }: { step: number, count: number, pending: boolean, select: (step: number) => void }) {
	const label = useExampleStepLabel()
	return <FormControl size="small" sx={{ minWidth: '12rem' }}>
		<Select inputProps={{ 'aria-label': label }} value={step} disabled={pending} onChange={event => select(Number(event.target.value))}
			sx={{ color: 'info.contrastText', backgroundColor: 'info.main', fontWeight: 'bold', '& svg': { color: 'inherit' } }}>
			<MenuItem value={0}>{messages.tryMain}</MenuItem>
			{Array.from({ length: count }, (_, index) => <MenuItem key={index} value={index + 1}>{getTryStepLabel(index + 1)}</MenuItem>)}
		</Select>
	</FormControl>
}
