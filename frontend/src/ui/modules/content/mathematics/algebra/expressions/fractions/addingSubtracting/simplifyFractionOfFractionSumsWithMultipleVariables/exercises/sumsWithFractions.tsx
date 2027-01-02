import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par, SubHead } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkIntermediate } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.simplifyFractionOfFractionSumsWithMultipleVariables.exercises.sumsWithFractions
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Simplify this as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ powers: false, roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const simplifyNumerator = {
	Problem({ solution: { variables, numerator } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the sum of fractions <BM>{numerator}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="numeratorIntermediate" prefix={<M>{numerator}=</M>} fullWidth preset="algebra" features={{ powers: false, roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, numerator, fraction1, fraction2, fraction1Intermediate, fraction2Intermediate, numeratorSplit, numeratorIntermediate } }: Content['Solution']) {
		return <Translation>
			<Par>To write the numerator <M>{numerator}</M> as a single fraction, we first have to find the least common multiple of the two denominators <M>{fraction1.denominator}</M> and <M>{fraction2.denominator}</M>. This is <M>{numeratorIntermediate.denominator}</M>. Both fractions should therefore get a denominator <M>{numeratorIntermediate.denominator}</M>.</Par>
			<Par>For the first fraction, we multiply both sides by <M>{variables.x!}</M>. This gives <BM>{fraction1} = {fraction1Intermediate}.</BM> For the second fraction, we multiply both sides by <M>{variables.w!}</M>. This results in <BM>{fraction2} = {fraction2Intermediate}.</BM> If we merge these two fractions together, we wind up with <BM>{numerator} = {numeratorSplit} = {numeratorIntermediate}.</BM></Par>
		</Translation>
	},
}

// Step 2.
const simplifyDenominator = {
	Problem({ solution: { variables, denominator } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the sum of fractions <BM>{denominator}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="denominatorIntermediate" prefix={<M>{denominator}=</M>} fullWidth preset="algebra" features={{ powers: false, roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, denominator, fraction3, fraction4, fraction3Intermediate, fraction4Intermediate, denominatorSplit, denominatorIntermediate } }: Content['Solution']) {
		return <Translation>
			<Par>To write the denominator <M>{denominator}</M> as a single fraction, we first have to find the least common multiple of the two denominators <M>{fraction3.denominator}</M> and <M>{fraction4.denominator}</M>. This is <M>{denominatorIntermediate.denominator}</M>. Both fractions should therefore get a denominator <M>{denominatorIntermediate.denominator}</M>.</Par>
			<Par>For the first fraction, we multiply both sides by <M>{variables.z!}</M>. This gives <BM>{fraction3} = {fraction3Intermediate}.</BM> For the second fraction, we multiply both sides by <M>{variables.y!}</M>. This results in <BM>{fraction4} = {fraction4Intermediate}.</BM> If we merge these two fractions together, we wind up with <BM>{denominator} = {denominatorSplit} = {denominatorIntermediate}.</BM></Par>
		</Translation>
	},
}

// Step 3.
const mergeFractions = {
	Problem({ solution: { variables, intermediate } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the fraction of fractions <BM>{intermediate}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{intermediate}=</M>} fullWidth preset="algebra" features={{ powers: false, roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expression, gcdValue, intermediateFlipped, intermediateMerged, ans } }: Content['Solution']) {
		return <Translation>
			<Par>When dividing something by a fraction, the rule says we may also multiply it by its inverse. So we can write this as <BM>{intermediateFlipped}.</BM> If we subsequently merge the fractions, then we can simplify this to <BM>{intermediateMerged}.</BM> We could still reorder this a bit to <BM>{ans}.</BM></Par>
			<SubHead>Short-cut</SubHead>
			<Par>We could have also multiplied both sides of the original fraction by <M>{variables.w!.multiply(variables.x!).multiply(variables.y!).multiply(variables.z!).divide(gcdValue).combine()}</M>. After simplifying the inner fractions, we then directly find that <BM>{expression} = {ans.flatten(['expandProductsOfSums', 'sortProducts'])}.</BM> However, this short-cut requires insights that are generally only obtained through lots of practice.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyNumerator, simplifyDenominator, mergeFractions],
	feedback: { fields: { numeratorIntermediate: [checkIntermediate], denominatorIntermediate: [checkIntermediate] } },
})
