import { useState } from 'react'
import { Button, Stack } from '@mui/material'

import { useFormSnapshot, useFormStore } from '@step-wise/form'
import type { InputExerciseSolution, InputExerciseValueOperations } from '@step-wise/input-exercises'
import { type InputValueMap, isInputValue } from '@step-wise/input-interpretation'

import { messages } from './messages.tsx'

// The component that renders the action buttons for an exercise form, including submit, give up, cancel, resolve, and insert solution.
export function ExerciseActions({ pending, submitting, giveUp, cancelAction, resolveEvent, solution, valueOperations, gradedValues, showIncorrect }: {
	pending: boolean
	submitting: boolean
	giveUp: () => void
	cancelAction?: () => Promise<boolean>
	resolveEvent?: () => Promise<boolean>
	solution: InputExerciseSolution | undefined
	valueOperations: InputExerciseValueOperations
	gradedValues: InputValueMap | undefined
	showIncorrect: boolean
}) {
	// Connect to the form.
	const store = useFormStore<InputValueMap>()
	const { fieldIds, inputValues, isSubmitting } = useFormSnapshot()

	// Buttons are disabled upon pending submissions.
	const disabled = pending || isSubmitting

	// Check if the current input values match the graded values, if available.
	const matchingInput = gradedValues && fieldIds.length === Object.keys(gradedValues).length && fieldIds.every(fieldId => Object.hasOwn(gradedValues, fieldId) && store.areInputValuesEqual(fieldId, inputValues[fieldId], gradedValues[fieldId]))

	// The function that inserts the solution into the form, if available, and updates the state accordingly.
	const [insertFailed, setInsertFailed] = useState(false)
	const solutionFields = solution ? fieldIds.flatMap(fieldId => {
		const input = inputValues[fieldId]
		return Object.hasOwn(solution, fieldId) && isInputValue(input) ? [{ fieldId, type: input.type }] : []
	}) : []
	function insertSolution() {
		if (!solution) return
		try {
			const values = Object.fromEntries(solutionFields.map(({ fieldId, type }) => [fieldId, valueOperations.toInputValue(solution[fieldId], type)]))
			store.patchInputValues(values)
			setInsertFailed(false)
		} catch {
			setInsertFailed(true)
		}
	}

	// Render the action buttons, including submit, give up, cancel, resolve, and insert solution, with appropriate states and handlers.
	return <>
		{showIncorrect && matchingInput && <p role="status">{messages.incorrect}</p>}
		<Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap', mt: 1 }}>
			<Button type="submit" variant="contained" disabled={disabled}>{submitting ? messages.submitting : messages.check}</Button>
			<Button type="button" disabled={disabled} onClick={giveUp}>{messages.giveUp}</Button>
			{cancelAction && <Button type="button" disabled={disabled} onClick={() => void cancelAction()}>{messages.cancelAction}</Button>}
			{resolveEvent && <Button type="button" disabled={disabled} onClick={() => void resolveEvent()}>{messages.resolveEvent}</Button>}
			{solutionFields.length > 0 && <Button type="button" disabled={disabled} onClick={insertSolution}>{messages.insertSolution}</Button>}
		</Stack>
		{insertFailed && <p role="alert">{messages.insertError}</p>}
	</>
}
