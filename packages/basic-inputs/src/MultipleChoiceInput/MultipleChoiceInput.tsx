import { type ReactNode, useId, useMemo } from 'react'
import { type SxProps, type Theme, Alert, Box } from '@mui/material'

import { type MultipleChoiceInputValue, multipleChoiceEqualityAdapter } from '@step-wise/value-types'
import type { FormFieldId, FormSectionId } from '@step-wise/form'
import { withTranslation } from '@step-wise/i18n'
import { useInputField } from '@step-wise/input-components'

import { useMultipleChoiceGroupLabel } from './messages.tsx'
import { createMultipleChoiceFieldDefinition, resolveMultipleChoiceMapping } from './fieldDefinition.ts'
import { type ChoiceFeedback, ChoiceOption } from './ChoiceOption.tsx'

export type { ChoiceFeedback } from './ChoiceOption.tsx'

export type MultipleChoiceGradingFeedback = {
	readonly inputValue: MultipleChoiceInputValue
	readonly group?: ChoiceFeedback
	readonly options?: Readonly<Partial<Record<number, ChoiceFeedback>>>
}

export interface MultipleChoiceInputProps {
	readonly fieldId: FormFieldId
	readonly sectionId?: FormSectionId
	readonly 'aria-label'?: string
	readonly choices: readonly ReactNode[]
	readonly mapping?: readonly number[]
	readonly multiple?: boolean
	readonly required?: boolean
	readonly readOnly?: boolean
	readonly disabled?: boolean
	readonly gradingFeedback?: MultipleChoiceGradingFeedback | undefined
	readonly sx?: SxProps<Theme>
}

function MultipleChoiceInputBase({ fieldId, sectionId, 'aria-label': ariaLabel, choices, mapping, multiple = false, required = true, readOnly = false, disabled = false, gradingFeedback, sx }: MultipleChoiceInputProps) {
	// Set up IDs for the respective parts.
	const groupId = useId()
	const messageId = `${groupId}-feedback`
	const defaultLabel = useMultipleChoiceGroupLabel()

	// Determine the mapping.
	const indices = resolveMultipleChoiceMapping(choices.length, mapping)
	const availableIndicesKey = [...indices].sort((a, b) => a - b).join(',')

	// Register the input field to the form.
	const definition = useMemo(() => createMultipleChoiceFieldDefinition(multiple, required, availableIndicesKey === '' ? [] : availableIndicesKey.split(',').map(Number)), [multiple, required, availableIndicesKey])
	const { inputState, inputValue, setInputState, validationState } = useInputField({ fieldId, sectionId, definition, readOnly, disabled })

	// Determine what feedback to show.
	const invalid = validationState.status === 'invalid'
	const grading = !invalid && gradingFeedback && multipleChoiceEqualityAdapter.isValue(inputValue.value)
		&& multipleChoiceEqualityAdapter.isValue(gradingFeedback.inputValue.value)
		&& multipleChoiceEqualityAdapter.areEqual(inputValue.value, gradingFeedback.inputValue.value) ? gradingFeedback : undefined
	const message = invalid ? validationState.feedback : grading?.group?.message
	const severity = invalid ? 'warning' : grading?.group?.correct ? 'success' : 'error'

	// Handler to update the choice value of a given option index.
	const changeChoice = (index: number, checked: boolean) => {
		if (readOnly || disabled) return
		if (!multiple) {
			setInputState(current => checked ? index : current === index ? [] : current)
		} else {
			setInputState(current => {
				const selected = Array.isArray(current) ? current : typeof current === 'number' ? [current] : []
				if (!checked) return selected.filter(value => value !== index)
				return selected.includes(index) ? selected : [...selected, index]
			})
		}
	}

	// Render the input field by showing its options.
	return <Box role={multiple ? 'group' : 'radiogroup'} aria-label={ariaLabel ?? defaultLabel} aria-invalid={invalid || undefined} aria-describedby={message ? messageId : undefined} sx={[{ width: '100%' }, ...(Array.isArray(sx) ? sx : [sx ?? {}])]}>
		<Box component="ul" sx={{ display: 'grid', gap: '0.6rem', listStyleType: 'none', m: '2px 3px 4px', p: 0 }}>
			{indices.map(index => <ChoiceOption key={index} name={groupId} index={index} multiple={multiple} checked={multiple ? Array.isArray(inputState) && inputState.includes(index) : inputState === index} disabled={disabled} readOnly={readOnly} feedback={grading?.options?.[index]} onChange={checked => changeChoice(index, checked)}>
				{choices[index]}
			</ChoiceOption>)}
		</Box>
		{message && <Alert id={messageId} severity={severity} sx={{ mx: '3px', mt: '0.6rem', borderRadius: '0.5rem' }}>{message}</Alert>}
	</Box>
}

export const MultipleChoiceInput = withTranslation(MultipleChoiceInputBase, {
	tag: 'multiple-choice',
	translatedProps: [{ name: 'choices', itemName: 'choice' }],
	canCopy: false,
	canDelete: false,
})
