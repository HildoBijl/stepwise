import { getPrecisionNumberFeedback } from '../PrecisionNumberInput/feedback.tsx'
import { getUnitFeedback } from '../UnitInput/feedback.tsx'

// Quantities reuse the feedback messages for their unit and value.
export function getQuantityFeedback(report: { correct: boolean, issue?: { code: string }, advisory?: { code: string } }) {
	return getUnitFeedback(report) ?? getPrecisionNumberFeedback(report)
}
