import { getIntegerFeedback } from './IntegerInput/feedback.tsx'
import { getMultipleChoiceFeedback } from './MultipleChoiceInput/feedback.tsx'

export const basicFeedbackTypes = {
	Integer: getIntegerFeedback,
	MultipleChoice: getMultipleChoiceFeedback,
}
