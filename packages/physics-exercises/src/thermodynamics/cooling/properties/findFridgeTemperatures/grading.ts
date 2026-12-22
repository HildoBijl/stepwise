import type { Quantity } from '@step-wise/physics-core'
import type { FieldGradeReport } from '@step-wise/input-exercises'
import { gradeQuantity } from '@step-wise/physics-grading'

// Diagnose the two common mistakes: applying the wrong temperature difference or using the wrong side of the refrigerator.
export function gradeFridgeTemperature(answer: Quantity, expected: Quantity, wrongDifference: Quantity, otherSide: Quantity, wrongOtherSide: Quantity): FieldGradeReport {
	const comparison = { value: { significantDigitTolerance: 1 } }
	const report = gradeQuantity(answer, expected, comparison)
	if (report.correct) return report
	if (otherSide.equals(answer, comparison)) return { correct: false, note: { code: 'wrongTemperatureSide' } }
	if (wrongDifference.equals(answer, comparison)) return { correct: false, note: { code: 'wrongTemperatureDifference' } }
	if (wrongOtherSide.equals(answer, comparison)) return { correct: false, note: { code: 'wrongTemperatureSideAndDifference' } }
	return report
}
