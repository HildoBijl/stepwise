import type { Quantity } from '@step-wise/physics-core'
import { type QuantityGradeReport, gradeQuantity } from '@step-wise/physics-grading'

// Allow for rounding in the intermediate states of a thermodynamic cycle.
export function gradeCycleQuantity(answer: Quantity, expected: Quantity): QuantityGradeReport {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 1 } })
}

// Energy balances involve several calculated quantities and use a slightly wider tolerance.
export function gradeEnergyQuantity(answer: Quantity, expected: Quantity): QuantityGradeReport {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02, significantDigitTolerance: 1 } })
}
