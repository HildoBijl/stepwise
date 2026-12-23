import { type ReactNode, useEffect, useState } from 'react'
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
	const matchesLastSubmission = gradedValues !== undefined && matchesInput(gradedValues)

	// Manage the insertion of the solution into the form.
	const [insertFailed, setInsertFailed] = useState(false)
	const [inserting, setInserting] = useState(false)
	const disabled = pending || isSubmitting || inserting
	const hasSolutionFields = solution && fieldIds.some(fieldId => Object.hasOwn(solution, fieldId) && solution[fieldId] !== undefined && isInputValue(inputValues[fieldId]))

	// Fill the current fields and continue when an inserted value reveals conditional fields.
	useEffect(() => {
		if (!inserting) return
		if (!solution) return setInserting(false)
		try {
			const { fieldIds: registered, inputValues: values } = store.getSnapshot()
			const active = sectionIds === undefined ? registered : [...new Set(sectionIds.flatMap(store.getSectionFieldIds))]
			const changes = Object.fromEntries(active.flatMap(fieldId => {
				const input = values[fieldId]
				if (!Object.hasOwn(solution, fieldId) || solution[fieldId] === undefined || !isInputValue(input)) return []
				const value = { ...input, ...valueOperations.toInputValue(solution[fieldId], input.type) }
				return store.areInputValuesEqual(fieldId, input, value) ? [] : [[fieldId, value]]
			}))
			if (Object.keys(changes).length > 0) store.patchInputValues(changes)
			else setInserting(false)
		} catch {
			setInsertFailed(true)
			setInserting(false)
		}
	}, [inserting, solution, store, sectionIds, valueOperations, inputValues])

	// Set up a handler that starts the insertion of the solution.
	function insertSolution() {
		if (!solution) return
		setInsertFailed(false)
		setInserting(true)
	}

	// Render the exercise buttons.
	return <>
		<ExerciseButtonRow>
			{hasSolutionFields && <Button type="button" variant="contained" color="info" startIcon={<QuickPracticeIcon />} disabled={disabled} onClick={insertSolution}>{messages.insertSolution}</Button>}
			<Button type="submit" variant="contained" startIcon={<Check />} disabled={disabled || matchesLastSubmission}>{submitting ? messages.submitting : messages.check}</Button>
			{(!example || giveUpLabel !== undefined) && <Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={giveUp}>{giveUpLabel ?? messages.giveUp}</Button>}
			{additionalActions}
		</ExerciseButtonRow>
		{insertFailed && <p role="alert">{messages.insertError}</p>}
	</>
}
