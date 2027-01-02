import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkBalance({ fieldReport }: FeedbackCheckData<unknown>) {
	if (fieldReport.note?.code === 'unbalancedEquation') return <FeedbackTranslation shared id="unbalancedEquation">The two sides of the equation should in the end be the same. This value is not equal to the other one.</FeedbackTranslation>
}
