import { getIntegerFeedback } from './IntegerInput/feedback.tsx'
import { getMultipleChoiceFeedback } from './MultipleChoiceInput/feedback.tsx'

export const fundamentalFeedbackTypes = {
	Integer: getIntegerFeedback,
	MultipleChoice: getMultipleChoiceFeedback,
}
