import { type PropsWithChildren, useCallback } from 'react'

import { Form } from '@step-wise/form'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import type { InputExerciseValueOperations } from '@step-wise/input-exercises'
import type { InputValue, InputValueMap } from '@step-wise/input-interpretation'

type ExerciseFormProps = PropsWithChildren<{
	valueOperations: InputExerciseValueOperations
	initialInputValues?: InputValueMap
	feedback?: GradingFeedbackSnapshot
	readOnly: boolean
	restoreInput: boolean
	onSubmit?: (input: InputValueMap) => Promise<boolean>
}>

export function ExerciseForm({ valueOperations, initialInputValues, feedback, readOnly, restoreInput, onSubmit, children }: ExerciseFormProps) {
	// Use the value operations to set up an input interpretation function for the form.
	const interpretInputValue = useCallback((inputValue: InputValue) => valueOperations.interpretInput({ field: inputValue }).field, [valueOperations])

	// Render the form with the initial input values, the input interpretation function, and the submit handler.
	return <Form<InputValueMap>
		readOnly={readOnly}
		initialInputValues={initialInputValues}
		initialInputUpdatePolicy={restoreInput ? 'always' : 'untouched'}
		interpretInputValue={interpretInputValue} onSubmit={async ({ inputValues }) => {
			if (!readOnly) await onSubmit?.(inputValues)
		}}>
		<FeedbackProvider snapshot={feedback}>{children}</FeedbackProvider>
	</Form>
}
