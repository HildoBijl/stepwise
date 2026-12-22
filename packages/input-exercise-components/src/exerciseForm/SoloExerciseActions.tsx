import { type ReactNode, useState } from 'react'
import { Button } from '@mui/material'
import { Check, Clear } from '@mui/icons-material'

import type { FormSectionId } from '@step-wise/form'
import type { InputExerciseSolution, InputExerciseValueOperations } from '@step-wise/input-exercises'
import { type InputValueMap, isInputValue } from '@step-wise/input-interpretation'

import { ExerciseButtonRow, QuickPracticeIcon, messages } from '../presentation/index.ts'

import { useExerciseFormState } from './useExerciseFormState.ts'

// The action buttons for solo exercises.
export function SoloExerciseActions({ pending, submitting, example, giveUp, solution, valueOperations, gradedValues, sectionIds, giveUpLabel, additionalActions }: {
	pending: boolean
	submitting: boolean
	example: boolean
	giveUp: () => void
	solution: InputExerciseSolution | undefined
	valueOperations: InputExerciseValueOperations
	gradedValues: InputValueMap | undefined
	sectionIds?: readonly FormSectionId[]
	giveUpLabel?: ReactNode
	additionalActions?: ReactNode
}) {
	// Determine the current status of the exercise form.
	const { store, fieldIds, inputValues, isSubmitting, matchesInput } = useExerciseFormState(sectionIds)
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
			{solutionFields.length > 0 && <Button type="button" variant="contained" color="info" startIcon={<QuickPracticeIcon />} disabled={disabled} onClick={insertSolution}>{messages.insertSolution}</Button>}
			<Button type="submit" variant="contained" startIcon={<Check />} disabled={disabled || matchesLastSubmission}>{submitting ? messages.submitting : messages.check}</Button>
			{(!example || giveUpLabel !== undefined) && <Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={giveUp}>{giveUpLabel ?? messages.giveUp}</Button>}
			{additionalActions}
		</ExerciseButtonRow>
		{insertFailed && <p role="alert">{messages.insertError}</p>}
	</>
}
