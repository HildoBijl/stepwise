import type { FieldFeedback } from '@step-wise/input-components'

export function getFeedbackPresentation(feedback: FieldFeedback | undefined) {
	// A stale warning describes the previous value.
	if (feedback?.type === 'validation') return { message: feedback.message, tone: 'warning' as const, invalid: !feedback.stale, stale: feedback.stale, subfields: undefined }

	// Grading feedback uses the correctness flag for its tone.
	const { correct, message, subfields } = feedback?.result ?? {}
	const tone = correct === undefined ? undefined : correct ? 'success' as const : 'error' as const
	return { message, tone, invalid: false, stale: false, subfields }
}
