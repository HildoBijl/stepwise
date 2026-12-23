import { deserializeExpression } from '@step-wise/cas'
import { Translation } from '@step-wise/i18n'
import { M } from '@step-wise/math-display'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function LCM() {
	return <>
		<Translation group={['practice', 'shared', 'problem']} id="leastCommonMultiple">Least common multiple</Translation>:
	</>
}

export function checkFraction({ fieldReport }: FeedbackCheckData<unknown>) {
	const note = fieldReport.note
	switch (note?.code) {
		case 'denominatorEquivalent': return <FeedbackTranslation shared id="denominatorEquivalent">Technically correct, but you can still simplify this.</FeedbackTranslation>
		case 'denominatorNotSmallestMultiple': return <FeedbackTranslation shared id="denominatorNotSmallestMultiple">This is indeed a multiple of both denominators, but it is not the <strong>smallest</strong> common multiple.</FeedbackTranslation>
		case 'denominatorWrongFactor': return <FeedbackTranslation shared id="denominatorWrongFactor">You've got the variables correct, but something is wrong with the number that you entered.</FeedbackTranslation>
		case 'denominatorMissingDependency': return <FeedbackTranslation shared id="denominatorMissingDependency">I can't find any <M>{deserializeExpression(note.data?.variable)}</M> in your answer. This variable was expected somewhere.</FeedbackTranslation>
		case 'wrongDenominator': return <FeedbackTranslation shared id="wrongDenominator">Your fraction doesn't have the desired denominator <M>{deserializeExpression(note.data?.denominator)}</M>.</FeedbackTranslation>
		case 'wrongNumerator': return <FeedbackTranslation shared id="wrongNumerator">The denominator is correct, but something is off in the numerator of your fraction.</FeedbackTranslation>
		case 'nonSimplifiedNumerator': return <FeedbackTranslation shared id="nonSimplifiedNumerator">You can still simplify the numerator of your fraction.</FeedbackTranslation>
		case 'correctFraction': return <FeedbackTranslation shared id="correctFraction">The fraction is correct, but you can still simplify it further.</FeedbackTranslation>
		case 'ansEquivalent': return <FeedbackTranslation shared id="ansEquivalent">This is correct, but it can be written simpler.</FeedbackTranslation>
		case 'denominatorCorrect': return <FeedbackTranslation shared id="denominatorCorrect">The denominator is correct, but something is off in the numerator of your fraction.</FeedbackTranslation>
		case 'nonSimplifiedFirstTerm': return <FeedbackTranslation shared id="nonSimplifiedFirstTerm">The first term of your answer can be simplified further.</FeedbackTranslation>
		case 'nonSimplifiedSecondTerm': return <FeedbackTranslation shared id="nonSimplifiedSecondTerm">The second term of your answer can be simplified further.</FeedbackTranslation>
	}
}
