import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkSimplified({ fieldReport }: FeedbackCheckData<unknown>) {
	if (fieldReport.note?.code === 'rightSideChanged') return <FeedbackTranslation shared id="rightSideChanged">Leave the right side of the equation unchanged!</FeedbackTranslation>
}
