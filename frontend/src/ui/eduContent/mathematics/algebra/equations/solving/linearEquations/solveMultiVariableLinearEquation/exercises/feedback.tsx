import { type Expression, deserializeExpression } from '@step-wise/cas'
import { M } from '@step-wise/math-display'
import { type FeedbackCheckData, FeedbackTranslation } from '@step-wise/input-exercise-components'

export function checkTermsMoved({ fieldReport, solution: { variables } }: FeedbackCheckData<{ solution: { variables: { x: Expression } } }>) {
	switch (fieldReport.note?.code) {
		case 'variableOnBothSides': return <FeedbackTranslation shared id="variableOnBothSides">Both sides of the equation still contain <M>{variables.x}</M>. Pull all terms with <M>{variables.x}</M> to the <em>same</em> side.</FeedbackTranslation>
		case 'missingVariable': return <FeedbackTranslation shared id="missingVariable">Your solution does not contain <M>{variables.x}</M>. Where did it go?</FeedbackTranslation>
		case 'oneVariable': return <FeedbackTranslation shared id="oneVariable">There were multiple terms with <M>{variables.x}</M>, but you only wrote down one.</FeedbackTranslation>
		case 'termWithoutVariable': return <FeedbackTranslation shared id="termWithoutVariable">You did bring all terms with <M>{variables.x}</M> to one side, but there's also a term <M>{deserializeExpression(fieldReport.note.data?.term)}</M> that does not contain <M>{variables.x}</M>.</FeedbackTranslation>
	}
}

export function checkPulledOut({ fieldReport, solution: { variables } }: FeedbackCheckData<{ solution: { variables: { x: Expression } } }>) {
	switch (fieldReport.note?.code) {
		case 'noSideWithoutVariable': return <FeedbackTranslation shared id="noSideWithoutVariable">You put the variable <M>{variables.x}</M> on both sides of the equation again. That was not supposed to happen.</FeedbackTranslation>
		case 'unequalSideWithoutVariable': return <FeedbackTranslation shared id="unequalSideWithoutVariable">The side without <M>{variables.x}</M> should remain the same!</FeedbackTranslation>
		case 'disappearedVariable': return <FeedbackTranslation shared id="disappearedVariable">You somehow let <M>{variables.x}</M> disappear entirely. That was not supposed to happen.</FeedbackTranslation>
		case 'unequalSide': return <FeedbackTranslation shared id="unequalSide">The side with <M>{variables.x}</M> is not equal to what it was before. Something went wrong during the rewriting.</FeedbackTranslation>
		case 'notOutsideOfBrackets': return <FeedbackTranslation shared id="notOutsideOfBrackets">You did not pull <M>{variables.x}</M> outside of brackets. You should write the side containing <M>{variables.x}</M> as <M>{variables.x}\cdot\left(\ldots\right)</M>, with on the dots an expression that's as simple as possible.</FeedbackTranslation>
	}
}
