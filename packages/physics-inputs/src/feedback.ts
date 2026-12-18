import { getPrecisionNumberFeedback } from './PrecisionNumberInput/feedback.tsx'
import { getQuantityFeedback } from './QuantityInput/feedback.tsx'
import { getUnitFeedback } from './UnitInput/feedback.tsx'

export const physicsFeedbackTypes = {
	PrecisionNumber: getPrecisionNumberFeedback,
	Unit: getUnitFeedback,
	Quantity: getQuantityFeedback,
}
