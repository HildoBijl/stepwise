import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'
import type { FieldGradeReport, FreeBodyDiagramIssueCode } from '@step-wise/mechanics-grading'

import { freeBodyDiagramMessages } from './messages.ts'

const address = { ...freeBodyDiagramMessages, group: ['freeBodyDiagram', 'feedback'] } as const

// Define the messages used for the FreeBodyDiagramInput. There is one message for the whole diagram, and loads are colored through subfields.
const messages = {
	missingLoads: data => <>
		{data.count === 1 ? <Translation {...address} id="missingLoad">There is still a load missing.</Translation> : <Translation {...address} id="missingLoads">There are still loads missing.</Translation>}
		{typeof data.pointName === 'string' && <>{' '}<Translation {...address} id="missingLoadAtPoint">Take another look at point {{ pointName: data.pointName }}.</Translation></>}
	</>,
	unexpectedLoads: data => data.count === 1
		? <Translation {...address} id="unexpectedLoad">One of the drawn loads is unnecessary. Take another look at the highlighted arrow.</Translation>
		: <Translation {...address} id="unexpectedLoads">Some drawn loads are unnecessary. Take another look at the highlighted arrows.</Translation>,
	incorrectLoads: data => data.count === 1
		? <Translation {...address} id="incorrectLoad">Check the type, position and direction of the highlighted load.</Translation>
		: <Translation {...address} id="incorrectLoads">Check the type, position and direction of the highlighted loads.</Translation>,
	incorrectLoadType: <Translation {...address} id="incorrectLoadType">Check whether the highlighted load should be a force or a moment.</Translation>,
	incorrectLoadPosition: <Translation {...address} id="incorrectLoadPosition">Check the application point of the highlighted load.</Translation>,
	incorrectForceLine: <Translation {...address} id="incorrectForceLine">The highlighted force is not on the expected line of action.</Translation>,
	incorrectForceDirection: <Translation {...address} id="incorrectForceDirection">Check the direction of the highlighted force.</Translation>,
	incorrectMomentDirection: <Translation {...address} id="incorrectMomentDirection">Check the sense of rotation of the highlighted moment.</Translation>,
	incorrectApplicationPoint: <Translation {...address} id="incorrectApplicationPoint">Check which end of the arrow is attached to the application point.</Translation>,
	incorrectOpeningDirection: <Translation {...address} id="incorrectOpeningDirection">Check the orientation of the gap in the highlighted moment arrow.</Translation>,
	parallelForces: <Translation {...address} id="parallelForces">The highlighted forces are parallel. Draw forces with independent directions.</Translation>,
} satisfies Record<FreeBodyDiagramIssueCode, FeedbackMessage>

// Turn a grading report into a feedback message.
export function getFreeBodyDiagramFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	const { note } = report
	if (report.correct) return
	const message = resolveFeedbackMessage(messages, note?.code, note?.data)
	if (message === undefined) return
	return { message }
}
