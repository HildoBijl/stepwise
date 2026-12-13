import { useState } from 'react'
import { Button, SvgIcon } from '@mui/material'
import { Check, Clear } from '@mui/icons-material'

import type { InputExerciseSolution, InputExerciseValueOperations } from '@step-wise/input-exercises'
import { type InputValueMap, isInputValue } from '@step-wise/input-interpretation'

import { ExerciseButtonRow, messages } from '../presentation/index.ts'

import { useExerciseFormState } from './useExerciseFormState.ts'

// The action buttons for solo exercises.
export function SoloExerciseActions({ pending, submitting, example, giveUp, solution, valueOperations, gradedValues }: {
	pending: boolean
	submitting: boolean
	example: boolean
	giveUp: () => void
	solution: InputExerciseSolution | undefined
	valueOperations: InputExerciseValueOperations
	gradedValues: InputValueMap | undefined
}) {
	// Determine the current status of the exercise form.
	const { store, fieldIds, inputValues, isSubmitting, matchesInput } = useExerciseFormState()
	const disabled = pending || isSubmitting
	const matchesLastSubmission = gradedValues !== undefined && matchesInput(gradedValues)

	// Manage the insertion of the solution into the form.
	const [insertFailed, setInsertFailed] = useState(false)
	const solutionFields = solution ? fieldIds.flatMap(fieldId => {
		const input = inputValues[fieldId]
		return Object.hasOwn(solution, fieldId) && solution[fieldId] !== undefined && isInputValue(input) ? [{ fieldId, input }] : []
	}) : []
	function insertSolution() {
		if (!solution) return
		try {
			const values = Object.fromEntries(solutionFields.map(({ fieldId, input }) => [fieldId, { ...input, ...valueOperations.toInputValue(solution[fieldId], input.type) }]))
			store.patchInputValues(values)
			setInsertFailed(false)
		} catch {
			setInsertFailed(true)
		}
	}

	// Render the exercise buttons.
	return <>
		<ExerciseButtonRow>
			{solutionFields.length > 0 && <Button type="button" variant="contained" color="info" startIcon={<InsertSolutionIcon />} disabled={disabled} onClick={insertSolution}>{messages.insertSolution}</Button>}
			<Button type="submit" variant="contained" startIcon={<Check />} disabled={disabled || matchesLastSubmission}>{submitting ? messages.submitting : messages.check}</Button>
			{!example && <Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={giveUp}>{messages.giveUp}</Button>}
		</ExerciseButtonRow>
		{insertFailed && <p role="alert">{messages.insertError}</p>}
	</>
}

function InsertSolutionIcon() {
	return <SvgIcon>
		<path d="M5 17.25V21h3.75l11-11L16 6.25zM22.75 7c.4-.4.4-1 0-1.4l-2.35-2.35c-.4-.4-1-.4-1.4 0l-2 2L20.75 9z" />
		<path d="M9 4h6M4 7h8M5 10h4M1 13h5" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
	</SvgIcon>
}
