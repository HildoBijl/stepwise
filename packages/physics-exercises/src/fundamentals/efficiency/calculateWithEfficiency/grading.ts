import { type Quantity, Unit } from '@step-wise/physics-core'
import type { FieldGradeReport } from '@step-wise/input-exercises'
import { gradeQuantity } from '@step-wise/physics-grading'

export function gradeEfficiency(answer: Quantity, expected: Quantity): FieldGradeReport {
	const report = gradeQuantity(answer, expected, { value: { significantDigitTolerance: 1 } })
	if (report.correct || !answer.unit.equals(new Unit(''), { checkSize: false })) return report
	const efficiency = answer.setUnit('').number
	if (efficiency < 0) return { correct: false, note: { code: 'negativeEfficiency' } }
	if (efficiency > 1) return { correct: false, note: { code: 'efficiencyAboveOne', data: { percentage: answer.unit.equals(new Unit('%')) } } }
	return report
}
