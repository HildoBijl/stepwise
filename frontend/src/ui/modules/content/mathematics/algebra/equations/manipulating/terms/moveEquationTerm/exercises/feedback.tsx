import { Condition } from '@step-wise/i18n'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkTermMovement({ fieldReport, solution }: FeedbackCheckData<{ solution: { positive: boolean, toLeft?: boolean } }>) {
	const { positive, toLeft } = solution
	switch (fieldReport.note?.code) {
		case 'termsNotCanceled': return <FeedbackTranslation shared id="termsNotCanceled">You <Condition value={positive}><Condition.True>subtracted the correct term from</Condition.True><Condition.False>added the correct term to</Condition.False></Condition> both sides, but you still have to cancel some terms.</FeedbackTranslation>
		case 'termsLeft': return <FeedbackTranslation shared id="termsLeft">There are still terms left on the <Condition value={toLeft === true}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> side of the equation.</FeedbackTranslation>
		case 'wrongSignUsed': return <FeedbackTranslation shared id="wrongSignUsed">If the term is <Condition value={positive}><Condition.True>added (with plus sign)</Condition.True><Condition.False>subtracted (with minus sign)</Condition.False></Condition> on one side, then when it's brought to the other side it should be <Condition value={positive}><Condition.True>subtracted (with minus sign)</Condition.True><Condition.False>added (with plus sign)</Condition.False></Condition>.</FeedbackTranslation>
	}
}
