import type { Expression } from '@step-wise/cas'
import { M } from '@step-wise/math-display'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkWrongBracketsExpanded({ fieldReport, solution: { factor2 } }: FeedbackCheckData<{ solution: { factor2: Expression } }>) {
	if (fieldReport.note?.code === 'wrongBracketsExpanded') return <FeedbackTranslation shared id="wrongBracketsExpanded">Make sure to expand all brackets, except for <M>\left({factor2}\right)</M>.</FeedbackTranslation>
}

export function checkBracketProduct({ fieldReport }: FeedbackCheckData<unknown>) {
	if (fieldReport.note?.code === 'bracketProductRemains') return <FeedbackTranslation shared id="bracketProductRemains">Make sure to expand one set of brackets: you cannot have brackets multiplied by brackets anymore.</FeedbackTranslation>
}
