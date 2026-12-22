import type { Quantity } from '@step-wise/physics-core'
import type { FieldGradeReport } from '@step-wise/input-exercises'
import { gradeQuantity } from '@step-wise/physics-grading'

export function gradeCOP(answer: Quantity, expected: Quantity, otherCOPDifference: number): FieldGradeReport {
	const comparison = { value: { significantDigitTolerance: 1 } }
	const report = gradeQuantity(answer, expected, comparison)
	if (!report.correct && expected.add(otherCOPDifference).equals(answer, comparison)) return { correct: false, note: { code: 'wrongUsefulEnergy' } }
	return report
}
