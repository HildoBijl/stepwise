import { type ReactNode, useId, useState } from 'react'

import type { FieldValidationState } from '@step-wise/form'
import { type FieldFeedback, getFeedbackPresentation } from '@step-wise/input-components'

export const fractionFrameStyles = { '& .InputFrame-editor:has([data-unit-fraction])': { pt: '0.1875rem', pb: '0.0625rem' } } as const

type PhysicsInputFrameOptions = {
	label?: ReactNode
	ariaLabel?: string
	placeholder?: string
	defaultPlaceholder: string
	feedback?: FieldFeedback
	validationState: FieldValidationState
}

// Set up the properties for an input frame and its editor, for physics-related inputs.
export function usePhysicsInputFrame({ label, ariaLabel, placeholder, defaultPlaceholder, feedback, validationState }: PhysicsInputFrameOptions) {
	// Set up field IDs and determine the field feedback.
	const id = useId()
	const labelId = label == null || label === '' ? undefined : `${id}-label`
	const feedbackId = `${id}-feedback`
	const { message, tone, invalid, stale } = getFeedbackPresentation(feedback)
	const describedBy = !stale && message != null && message !== false && message !== '' ? feedbackId : undefined

	// Upon certain errors we can flash the border of the input frame.
	const [warningFlashKey, setWarningFlashKey] = useState<number>()

	return {
		frameProps: { label, labelId, feedback: message, feedbackId, feedbackTone: tone, feedbackStale: stale, warningFlashKey },
		editorProps: {
			placeholder: placeholder ?? defaultPlaceholder,
			ariaLabel: ariaLabel ?? (labelId ? undefined : defaultPlaceholder),
			labelId: ariaLabel ? undefined : labelId,
			invalid,
			validating: validationState.status === 'validating',
			describedBy,
			onRejectedPaste: () => setWarningFlashKey(key => (key ?? 0) + 1),
		},
	}
}
