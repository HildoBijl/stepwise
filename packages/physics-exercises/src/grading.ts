import type { Quantity } from '@step-wise/physics-core'
import { type QuantityGradeReport, gradeQuantity } from '@step-wise/physics-grading'

// Grade a calculated quantity with the usual numerical tolerance for physics exercises.
export function gradeCalculatedQuantity(answer: Quantity, expected: Quantity): QuantityGradeReport {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } })
}
