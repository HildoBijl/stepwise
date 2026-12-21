import type { FieldGradeReport, IntegerIssueCode } from '@step-wise/exercise-grading'
import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'

const address = { folder: ['packages', 'inputs'], catalog: 'basic', group: ['integer', 'feedback'], allowMissingProvider: true } as const

// Define standard messages.
const messages = {
	missingMinusSign: <Translation {...address} id="missingMinusSign">You forgot the minus sign.</Translation>,
	unnecessaryMinusSign: <Translation {...address} id="unnecessaryMinusSign">Try removing the minus sign.</Translation>,
	tooHigh: <Translation {...address} id="tooHigh">Your answer is too large.</Translation>,
	tooLow: <Translation {...address} id="tooLow">Your answer is too small.</Translation>,
	negativeTooHigh: <Translation {...address} id="negativeTooHigh">Your answer is (magnitude-based) too small. We expected something even more negative.</Translation>,
	negativeTooLow: <Translation {...address} id="negativeTooLow">Your answer is (magnitude-based) too large. We expected something closer to zero.</Translation>,
} satisfies Record<IntegerIssueCode, FeedbackMessage>

// Set up the feedback function for this type.
export function getIntegerFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	if (report.correct) return
	const message = resolveFeedbackMessage(messages, report.note?.code, report.note?.data)
	return message === undefined ? undefined : { message }
}
