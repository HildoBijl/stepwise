import type { FieldGradeReport } from '@step-wise/physics-grading'
import { FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkCOP({ fieldReport }: { fieldReport: FieldGradeReport }) {
	if (fieldReport.note?.code === 'wrongUsefulEnergy') return <FeedbackTranslation shared id="wrongUsefulEnergy">Almost! Take another look at which energy transfer is useful here.</FeedbackTranslation>
}
