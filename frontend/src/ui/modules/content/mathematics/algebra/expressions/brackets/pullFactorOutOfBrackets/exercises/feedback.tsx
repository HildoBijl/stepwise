import type { Expression } from '@step-wise/cas'
import { M } from '@step-wise/math-display'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkFactorization({ fieldReport, solution: { factor, expression } }: FeedbackCheckData<{ solution: { factor: Expression, expression: Expression } }>) {
	switch (fieldReport.note?.code) {
		case 'missingFactor': return <FeedbackTranslation shared id="missingFactor">Your answer should be of the form <M>{factor} \cdot \left(\ldots\right)</M>.</FeedbackTranslation>
		case 'incorrectFractionDenominator': return <FeedbackTranslation shared id="incorrectFractionDenominator">Your answer should be in the given starting form. Have you put the factor <M>{factor}</M> in the denominator of a fraction?</FeedbackTranslation>
		case 'incorrectFractionNumerator': return <FeedbackTranslation shared id="incorrectFractionNumerator">Your answer should be in the given starting form. Have you put the original expression <M>{expression}</M> in the numerator of a fraction?</FeedbackTranslation>
		case 'hasFractionBeenSplit': return <FeedbackTranslation shared id="hasFractionBeenSplit">Have you split up the fraction into a summation?</FeedbackTranslation>
	}
}
