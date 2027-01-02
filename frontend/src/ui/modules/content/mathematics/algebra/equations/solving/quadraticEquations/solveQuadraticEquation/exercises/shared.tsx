import type { Expression } from '@step-wise/cas'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { FeedbackTranslation, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

import { NumSolutionsInput, numericFeatures } from '../../answers'

type Data = { solution: { x: string, variables: { x: Expression }, a: Expression, b: Expression, c: Expression, solutionFull: Expression, DFull: Expression, D: Expression } }

// Step 1.
export const identifyCoefficients = {
	Problem({ solution: { variables: { x } } }: Data) {
		return <>
			<Par><Translation>Find the values for <M>a</M>, <M>b</M> and <M>c</M> so that the given equation matches the standard form for quadratic equations <M>a{x}^2 + b{x}+c = 0</M>.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<ExpressionInput fieldId="a" prefix={<M>a=</M>} fullWidth preset="numeric" features={numericFeatures} validateDomainValue={validateWithVariables([])} />
					<ExpressionInput fieldId="b" prefix={<M>b=</M>} fullWidth preset="numeric" features={numericFeatures} validateDomainValue={validateWithVariables([])} />
					<ExpressionInput fieldId="c" prefix={<M>c=</M>} fullWidth preset="numeric" features={numericFeatures} validateDomainValue={validateWithVariables([])} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { a, b, c } }: Data) {
		return <Par><Translation>By comparing the equations, we can see that <M>a = {a}</M>, <M>b = {b}</M> and <M>c = {c}</M>.</Translation></Par>
	},
}

// Step 2.
export const substituteFormula = {
	Problem({ solution: { x } }: Data) {
		return <>
			<Par><Translation>Substitute <M>a</M>, <M>b</M> and <M>c</M> into the quadratic formula. (You can use the plus/minus symbol from the app's internal keyboard, or type &quot;pm&quot;.)</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="solutionFull" prefix={<M>{x}=</M>} fullWidth preset="numeric" features={{ ...numericFeatures, plusMinus: true }} validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { a, b, c, solutionFull } }: Data) {
		return <Par><Translation>The quadratic formula states that <BM>x = \frac(-b \pm \sqrt(b^2 - 4ac))(2a).</BM> Entering the values <M>a = {a}</M>, <M>b = {b}</M> and <M>c = {c}</M> turns this into <BM>{solutionFull}.</BM></Translation></Par>
	},
}

// Step 3.
export const calculateDiscriminant = {
	Problem() {
		return <>
			<Par><Translation>Calculate the value of the discriminant (the number within the square root).</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="D" prefix={<M>b^2 - 4ac=</M>} fullWidth preset="numeric" features={numericFeatures} validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { DFull, D } }: Data) {
		return <Translation>
			<Par>We can directly calculate that <M>{DFull}</M> equals <M>{D}</M>.</Par>
		</Translation>
	},
}

// Step 4.
export function DetermineCountProblem({ solution: { x } }: Data) {
	return <>
		<Par><Translation>Based on the value of the discriminant, determine how many solutions the given equation has.</Translation></Par>
		<StepInputArea><NumSolutionsInput x={x} /></StepInputArea>
	</>
}

export function getCountFeedback({ index, optionCorrect }: { index: number, optionCorrect: boolean }) {
	switch (index) {
		case 0: return optionCorrect ? <FeedbackTranslation shared id="0Correct">Exactly. The discriminant <M>D = b^2 - 4ac</M> is negative, so the square root has no valid outcomes.</FeedbackTranslation> : <FeedbackTranslation shared id="0Incorrect">This is not correct. This would be the case when the discriminant <M>D = b^2 - 4ac</M> is smaller than zero.</FeedbackTranslation>
		case 1: return optionCorrect ? <FeedbackTranslation shared id="1Correct">Spot on! The discriminant <M>D = b^2 - 4ac</M> is equal to zero.</FeedbackTranslation> : <FeedbackTranslation shared id="1Incorrect">That can't be true. This is only the case when the discriminant <M>D = b^2 - 4ac</M> is equal to zero.</FeedbackTranslation>
		case 2: return optionCorrect ? <FeedbackTranslation shared id="2Correct">Exactly! After all, the discriminant <M>D = b^2 - 4ac</M> is larger than zero.</FeedbackTranslation> : <FeedbackTranslation shared id="2Incorrect">This doesn't add up. This would be the case when the discriminant <M>D = b^2 - 4ac</M> is larger than zero.</FeedbackTranslation>
		case 3: return <FeedbackTranslation shared id="3Incorrect">No, this cannot be the case. A quadratic equation never has more than two solutions.</FeedbackTranslation>
	}
}
