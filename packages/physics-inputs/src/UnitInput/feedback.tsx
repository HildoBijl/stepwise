import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'
import type { FieldGradeReport, UnitIssueCode } from '@step-wise/physics-grading'

const address = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['unit', 'feedback'], allowMissingProvider: true } as const

// Define standard messages.
const issues = {
	nonStandardUnit: <Translation {...address} id="nonStandardUnit">This is not in standard units.</Translation>,
	wrongDimension: <Translation {...address} id="wrongDimension">This unit has the wrong physical dimension. Check which unit you need.</Translation>,
	wrongUnitSize: <Translation {...address} id="wrongUnitSize">The unit has the right dimension, but its size is different. Check the prefixes and units you used.</Translation>,
	reorderedUnit: <Translation {...address} id="reorderedUnit">The unit is equivalent, but the order of its factors is different from what is required.</Translation>,
	equivalentUnit: <Translation {...address} id="equivalentUnit">The unit is equivalent, but it is written in a different form from what is required.</Translation>,
} satisfies Record<UnitIssueCode, FeedbackMessage>

// Set up the feedback function for this type.
export function getUnitFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	if (report.correct) return
	const message = resolveFeedbackMessage(issues, report.note?.code, report.note?.data)
	return message === undefined ? undefined : { message }
}
