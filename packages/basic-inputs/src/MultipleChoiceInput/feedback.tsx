import type { FieldGradeReport, MultipleChoiceIssueCode } from '@step-wise/exercise-grading'
import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, getCorrectnessFeedback, resolveFeedbackMessage } from '@step-wise/input-components'

const address = { folder: ['packages', 'inputs'], catalog: 'basic', group: ['multipleChoice', 'feedback'], allowMissingProvider: true } as const

// Define standard messages.
const issueMessages = {
	missingOptions: <Translation {...address} id="missingOptions">Some correct options are still missing.</Translation>,
} satisfies Record<MultipleChoiceIssueCode, FeedbackMessage>
const noOptions = <Translation {...address} id="noOptions">Correct, none of the options apply.</Translation>

// Set up the feedback function for this type.
export function getMultipleChoiceFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	// Attach a message to each chosen field.
	if (report.subfields === undefined) return
	const subfields = Object.fromEntries(Object.entries(report.subfields).map(([index, { correct }]) => [index, { correct, message: getCorrectnessFeedback(correct) }]))

	// Based on a potential issue code, attach a general message.
	if (!report.correct && Object.values(subfields).some(option => option.correct)) {
		const message = resolveFeedbackMessage(issueMessages, report.note?.code, report.note?.data)
		if (message !== undefined) return { subfields, message }
	}
	if (Object.keys(subfields).length === 0) return { subfields, message: report.correct ? noOptions : getCorrectnessFeedback(false) }

	// Otherwise, only show subfield feedback.
	return { subfields }
}
