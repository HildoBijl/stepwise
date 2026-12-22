import type { FieldGradeReport } from '@step-wise/physics-grading'
import { FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkEfficiency({ fieldReport }: { fieldReport: FieldGradeReport }) {
	if (fieldReport.note?.code === 'negativeEfficiency') return <FeedbackTranslation shared id="negativeEfficiency">Efficiency can never be negative.</FeedbackTranslation>
	if (fieldReport.note?.code === 'efficiencyAboveOne') return fieldReport.note.data?.percentage
		? <FeedbackTranslation shared id="efficiencyAboveHundredPercent">Efficiency can never exceed 100%.</FeedbackTranslation>
		: <FeedbackTranslation shared id="efficiencyAboveOne">Efficiency can never exceed 1.</FeedbackTranslation>
}
