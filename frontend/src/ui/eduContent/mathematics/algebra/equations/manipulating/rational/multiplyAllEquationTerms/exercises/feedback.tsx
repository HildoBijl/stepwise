import type { Expression } from '@step-wise/cas'
import { M } from '@step-wise/math-display'
import { Condition } from '@step-wise/i18n'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkForm({ fieldReport, solution: { factor } }: FeedbackCheckData<{ solution: { factor: Expression } }>) {
	const { note } = fieldReport
	switch (note?.code) {
		case 'incorrectForm': {
			const form = note.data?.division ? <M>\frac(\left(\ldots\right))({factor})</M> : <M>{factor} \cdot \left(\ldots\right)</M>
			return <FeedbackTranslation shared id="incorrectForm">Both sides should be of the form {form}. Your <Condition value={note.data?.side === 'left'}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> side is not set up this way.</FeedbackTranslation>
		}
		case 'incorrectCopy': return <FeedbackTranslation shared id="incorrectCopy">It looks like you didn't copy the original equation properly on the <Condition value={note.data?.side === 'left'}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> side.</FeedbackTranslation>
	}
}
