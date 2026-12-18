import type { ReactNode } from 'react'

import { Translation } from '@step-wise/i18n'
import type { UnitIssueCode } from '@step-wise/physics-grading'

const address = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['unit', 'feedback'], allowMissingProvider: true } as const

// Define standard messages.
const issues = {
	wrongDimension: <Translation {...address} id="wrongDimension">This unit has the wrong physical dimension. Check which unit you need.</Translation>,
	wrongUnitSize: <Translation {...address} id="wrongUnitSize">The unit has the right dimension, but its size is different. Check the prefixes and units you used.</Translation>,
	reorderedUnit: <Translation {...address} id="reorderedUnit">The unit is equivalent, but the order of its factors is different from what is required.</Translation>,
	equivalentUnit: <Translation {...address} id="equivalentUnit">The unit is equivalent, but it is written in a different form from what is required.</Translation>,
} satisfies Record<UnitIssueCode, ReactNode>

// Set up the feedback function for this type.
export function getUnitFeedback(report: { correct: boolean, issue?: { code: string } }) {
	const code = !report.correct && report.issue?.code
	return code && Object.hasOwn(issues, code) ? { message: issues[code as UnitIssueCode] } : undefined
}
