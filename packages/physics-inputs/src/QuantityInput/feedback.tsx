import type { FeedbackPresentation } from '@step-wise/input-components'
import type { FieldGradeReport } from '@step-wise/physics-grading'

import { getPrecisionNumberFeedback } from '../PrecisionNumberInput/feedback.tsx'
import { getUnitFeedback } from '../UnitInput/feedback.tsx'

// Quantities reuse the feedback messages for their unit and value.
export function getQuantityFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	return getUnitFeedback(report) ?? getPrecisionNumberFeedback(report)
}
