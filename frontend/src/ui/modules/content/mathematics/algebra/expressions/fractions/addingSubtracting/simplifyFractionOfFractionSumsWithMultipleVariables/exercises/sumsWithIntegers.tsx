import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par, SubHead } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkIntermediate } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.simplifyFractionOfFractionSumsWithMultipleVariables.exercises.sumsWithIntegers
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Simplify this as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const simplifyNumerator = {
	Problem({ solution: { variables, numerator } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the sum of fractions <BM>{numerator}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="numeratorIntermediate" prefix={<M>{numerator}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { term1, fraction1, numerator, term1Intermediate, numeratorSplit, numeratorIntermediate } }: Content['Solution']) {
		return <Translation>
			<Par>To write the numerator <M>{numerator}</M> as a single fraction, we should turn <M>{term1}</M> into a fraction with denominator equal to <M>{fraction1.denominator}</M>. This can be accomplished by multiplying above and below by <M>{fraction1.denominator}</M>. This results in <BM>{term1} = {term1Intermediate}.</BM> We can now merge the fractions into <BM>{numerator} = {numeratorSplit} = {numeratorIntermediate}.</BM></Par>
		</Translation>
	},
}

// Step 2.
const simplifyDenominator = {
	Problem({ solution: { variables, denominator } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the sum of fractions <BM>{denominator}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="denominatorIntermediate" prefix={<M>{denominator}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { term2, fraction2, denominator, term2Intermediate, denominatorSplit, denominatorIntermediate } }: Content['Solution']) {
		return <Translation>
			<Par>To write the denominator <M>{denominator}</M> as a single fraction, we should turn <M>{term2}</M> into a fraction with denominator equal to <M>{fraction2.denominator}</M>. This can be accomplished by multiplying above and below by <M>{fraction2.denominator}</M>. This results in <BM>{term2} = {term2Intermediate}.</BM> We can now merge the fractions into <BM>{denominator} = {denominatorSplit} = {denominatorIntermediate}.</BM></Par>
		</Translation>
	},
}

// Step 3.
const mergeFractions = {
	Problem({ solution: { variables, intermediate } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the fraction of fractions <BM>{intermediate}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{intermediate}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expression, intermediate, ans } }: Content['Solution']) {
		return <Translation>
			<Par>When dividing something by a fraction, the rule says we may also multiply it by its inverse. So we can write this as <BM>{intermediate.numerator.multiply(intermediate.denominator.invert())}.</BM> If we subsequently merge the fractions, then we can simplify this to <BM>{ans}.</BM> Optionally we can also expand the brackets here, but this is not necessarily required.</Par>
			<SubHead>Short-cut</SubHead>
			<Par>We could have also multiplied both sides of the original fraction by <M>{variables.x!.multiply(variables.y!).flatten(['sortProducts'])}</M>. After simplifying the inner fractions, we then directly find that <BM>{expression} = {ans.flatten(['expandProductsOfSums', 'sortProducts', 'combineLikeFactors', 'combineNumbersInSums'])}.</BM> However, this short-cut requires insights that are generally only obtained through lots of practice.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyNumerator, simplifyDenominator, mergeFractions],
	feedback: { fields: { numeratorIntermediate: [checkIntermediate], denominatorIntermediate: [checkIntermediate] } },
})
