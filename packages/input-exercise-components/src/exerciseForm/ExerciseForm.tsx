import { type ComponentPropsWithoutRef, type PropsWithChildren, useCallback } from 'react'

import { type FormSectionId, Form } from '@step-wise/form'
import type { InputExerciseValueOperations } from '@step-wise/input-exercises'
import type { InputValue, InputValueMap } from '@step-wise/input-interpretation'

type ExerciseFormProps = PropsWithChildren<Pick<ComponentPropsWithoutRef<'form'>, 'onFocusCapture' | 'onBlurCapture'> & {
	valueOperations: InputExerciseValueOperations
	initialInputValues?: InputValueMap
	readOnly: boolean
	displayOnly: boolean
	restoreInput: boolean
	submissionSections?: readonly FormSectionId[]
	onSubmit?: (input: InputValueMap) => Promise<boolean>
}>

export function ExerciseForm({ valueOperations, initialInputValues, readOnly, displayOnly, restoreInput, submissionSections, onSubmit, children, onFocusCapture, onBlurCapture }: ExerciseFormProps) {
	// Use the value operations to set up an input interpretation function for the form.
	const interpretInputValue = useCallback((inputValue: InputValue) => valueOperations.interpretInput({ field: inputValue }).field, [valueOperations])

	// Render the form with the initial input values, the input interpretation function, and the submit handler.
	return <Form<InputValueMap>
		submissionSections={submissionSections}
		readOnly={readOnly}
		displayOnly={displayOnly}
		onFocusCapture={onFocusCapture}
		onBlurCapture={onBlurCapture}
		initialInputValues={initialInputValues}
		initialInputUpdatePolicy={restoreInput ? 'always' : 'untouched'}
		interpretInputValue={interpretInputValue} onSubmit={async ({ inputValues }) => { if (!readOnly && !displayOnly) await onSubmit?.(inputValues) }}>
		{children}
	</Form>
}
