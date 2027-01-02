import type { FieldGradeReport } from '@step-wise/physics-grading'
import { FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkColdTemperature({ fieldReport }: { fieldReport: FieldGradeReport }) {
	return getTemperatureFeedback(fieldReport, 'cold')
}

export function checkWarmTemperature({ fieldReport }: { fieldReport: FieldGradeReport }) {
	return getTemperatureFeedback(fieldReport, 'warm')
}

function getTemperatureFeedback(report: FieldGradeReport, side: 'cold' | 'warm') {
	if (report.note?.code === 'wrongTemperatureSide') return <FeedbackTranslation shared id="wrongTemperatureSide">That's the temperature on the other side. Check where the condenser and evaporator are located.</FeedbackTranslation>
	if (report.note?.code === 'wrongTemperatureSideAndDifference') return <FeedbackTranslation shared id="wrongTemperatureSideAndDifference">Check which side you need, and whether to add or subtract the temperature difference.</FeedbackTranslation>
	if (report.note?.code === 'wrongTemperatureDifference') return side === 'cold'
		? <FeedbackTranslation shared id="coldTemperatureDifference">Should the refrigerant in the evaporator be warmer or colder than the space it absorbs heat from?</FeedbackTranslation>
		: <FeedbackTranslation shared id="warmTemperatureDifference">Should the refrigerant in the condenser be warmer or colder than the space it releases heat to?</FeedbackTranslation>
}
