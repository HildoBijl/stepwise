import { type Expression, deserializeExpression } from '@step-wise/cas'
import { M } from '@step-wise/math-display'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkIntermediate({ solution: { fraction1, fraction2 }, fieldReport }: FeedbackCheckData<{ solution: { fraction1: Expression, fraction2: Expression } }>) {
	const note = fieldReport.note
	switch (note?.code) {
		case 'wrongDenominatorWithLCM': return <FeedbackTranslation shared id="wrongDenominatorWithLCM">Your fraction does not have the right denominator. Is your denominator the least common multiple of <M>{fraction1.denominator}</M> and <M>{fraction2.denominator}</M>?</FeedbackTranslation>
		case 'wrongDenominatorWithExpectation': return <FeedbackTranslation shared id="wrongDenominatorWithExpectation">Your fraction does not have the right denominator. Try setting up a fraction with <M>{deserializeExpression(note.data?.denominator)}</M> in the denominator.</FeedbackTranslation>
		case 'wrongNumerator': return <FeedbackTranslation shared id="wrongNumerator">The denominator is correct, but there's something wrong in the numerator of your fraction.</FeedbackTranslation>
	}
}
