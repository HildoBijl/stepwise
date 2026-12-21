import type { ReactNode } from 'react'

import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'
import type { EquationAdvisoryCode, EquationIssueCode, ExpressionAdvisoryCode, ExpressionIssueCode, FieldGradeReport } from '@step-wise/mathematics-grading'

import { getExpressionFeedbackMessage } from '../ExpressionInput/index.ts'
import { equationMessages } from '../translationScopes.ts'

const address = { ...equationMessages, group: ['equation', 'feedback'] } as const

function sideMessage(side: unknown, messages: { left: ReactNode, right: ReactNode, other: ReactNode }): ReactNode {
	return messages[side === 'left' || side === 'right' ? side : 'other']
}

// Equation-specific feedback. Expression notes are handled by the shared expression messages.
const messages = {
	originalEquation: <Translation {...address} id="originalEquation">This is still the original equation. Try rewriting it.</Translation>,
	equivalentEquation: <Translation {...address} id="equivalentEquation">Your equation is mathematically equivalent to the expected equation. Try writing it in the required form.</Translation>,
	nonEquivalentEquation: <Translation {...address} id="nonEquivalentEquation">Your equation is not equivalent to the expected equation. Take another look at your steps.</Translation>,
	sidesSwitched: <Translation {...address} id="sidesSwitched">The two sides of the equation are switched. Try swapping them.</Translation>,
	oneSideCorrect: data => <>
		{sideMessage(data.side, {
			left: <Translation {...address} id="oneSideCorrectLeft">The left side of your equation is correct.</Translation>,
			right: <Translation {...address} id="oneSideCorrectRight">The right side of your equation is correct.</Translation>,
			other: <Translation {...address} id="oneSideCorrect">One side of your equation is correct.</Translation>,
		})}{' '}
		{data.incorrectSideEquivalent === true ? <Translation {...address} id="otherSideEquivalent">The other side is equivalent to what was expected, but still needs to be written in the required form.</Translation> : <Translation {...address} id="otherSideIncorrect">Take another look at the other side.</Translation>}
	</>,
	oneSideSwitched: data => sideMessage(data.side, {
		left: <Translation {...address} id="oneSideSwitchedLeft">The expression on the left is correct, but it belongs on the right.</Translation>,
		right: <Translation {...address} id="oneSideSwitchedRight">The expression on the right is correct, but it belongs on the left.</Translation>,
		other: <Translation {...address} id="oneSideSwitched">One of your expressions is correct, but it is on the wrong side of the equation.</Translation>,
	}),
	incorrectEquationSide: data => sideMessage(data.side, {
		left: <Translation {...address} id="incorrectEquationSideLeft">There seems to be an error on the left side of your equation.</Translation>,
		right: <Translation {...address} id="incorrectEquationSideRight">There seems to be an error on the right side of your equation.</Translation>,
		other: <Translation {...address} id="incorrectEquationSide">Check the sides of your equation again.</Translation>,
	}),
	unsimplifiedSide: data => sideMessage(data.side, {
		left: <Translation {...address} id="unsimplifiedSideLeft">You can still simplify the left side of your equation.</Translation>,
		right: <Translation {...address} id="unsimplifiedSideRight">You can still simplify the right side of your equation.</Translation>,
		other: <Translation {...address} id="unsimplifiedSide">One side of your equation can be simplified further.</Translation>,
	}),
} satisfies Record<Exclude<EquationIssueCode | EquationAdvisoryCode, ExpressionIssueCode | ExpressionAdvisoryCode>, FeedbackMessage>

// Turn a grading report into a message. Try to do so first for equations in general. If this fails, focus on the expression messages.
export function getEquationFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	// Attempt to resolve the feedback on the equation.
	const { note } = report
	const equationMessage = resolveFeedbackMessage(messages, note?.code, note?.data)
	if (equationMessage !== undefined) return { message: equationMessage }

	// There is only feedback on expressions. Give this feedback, with a note on in which side it occurs.
	const message = getExpressionFeedbackMessage(note)
	if (message === undefined) return
	const side = note?.data?.side
	if (side === 'left') return { message: <>{message}{' '}<Translation {...address} id="checkLeftSide">Focus on the left side of the equation.</Translation></> }
	if (side === 'right') return { message: <>{message}{' '}<Translation {...address} id="checkRightSide">Focus on the right side of the equation.</Translation></> }
	return { message }
}
