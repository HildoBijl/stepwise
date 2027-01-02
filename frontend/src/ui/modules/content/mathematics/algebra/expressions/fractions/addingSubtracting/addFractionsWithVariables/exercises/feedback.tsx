import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkCommonDenominator({ fieldReport }: FeedbackCheckData<unknown>) {
	switch (fieldReport.note?.code) {
		case 'notTwoFractions': return <FeedbackTranslation shared id="notTwoFractions">We are expecting a sum of two fractions. Only rewrite the fractions and don't merge them together yet.</FeedbackTranslation>
		case 'unequalDenominators': return <FeedbackTranslation shared id="unequalDenominators">The two fractions do not have the same denominator.</FeedbackTranslation>
		case 'unsimplifiedNumerator': return <FeedbackTranslation shared id="unsimplifiedNumerator">You can still further simplify the numerators.</FeedbackTranslation>
	}
}
