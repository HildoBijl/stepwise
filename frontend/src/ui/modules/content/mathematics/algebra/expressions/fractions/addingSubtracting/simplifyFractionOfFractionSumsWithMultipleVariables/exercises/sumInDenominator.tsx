import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par, SubHead } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkIntermediate } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.simplifyFractionOfFractionSumsWithMultipleVariables.examples.sumInDenominator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Simplify this as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const simplifyDenominator = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the sum of fractions <BM>{expression.denominator}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="intermediate" prefix={<M>{expression.denominator}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, fraction1, fraction2, expression, fraction1Intermediate, fraction2Intermediate, intermediateSplit, intermediate } }: Content['Solution']) {
		return <Translation>
			<Par>To write the denominator <M>{expression.denominator}</M> as a single fraction, we first have to find the least common multiple of the two denominators <M>{fraction1.denominator}</M> and <M>{fraction2.denominator}</M>. This is <M>{intermediate.denominator}</M>. Both fractions should therefore get a denominator <M>{intermediate.denominator}</M>.</Par>
			<Par>For the first fraction, we multiply both sides by <M>{variables.y!}</M>. This gives <BM>{fraction1} = {fraction1Intermediate}.</BM> For the second fraction, we multiply both sides by <M>{variables.x!}</M>. This results in <BM>{fraction2} = {fraction2Intermediate}.</BM> If we merge these two fractions together, we wind up with <BM>{expression.denominator} = {intermediateSplit} = {intermediate}.</BM></Par>
		</Translation>
	},
}

// Step 2.
const mergeFractions = {
	Problem({ solution: { variables, expressionWithIntermediate } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the fraction of fractions <BM>{expressionWithIntermediate}</BM> as a single fraction. Simplify it as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expressionWithIntermediate}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expression, gcdValue, numerator, intermediate, ans } }: Content['Solution']) {
		return <Translation>
			<Par>When dividing something by a fraction, the rule says we may also multiply it by its inverse. So we can write this as <BM>{numerator.multiply(intermediate.invert())}.</BM> If we subsequently merge the fractions, as well as cancel the factor <M>{variables.x!}</M> that appears in all terms on both sides, then we can simplify this to <BM>{ans}.</BM> This cannot be simplified further.</Par>
			<SubHead>Short-cut</SubHead>
			<Par>We could have also multiplied both sides of the original fraction by <M>{variables.x!.toPower(2).multiply(variables.y!).divide(gcdValue).combine()}</M>. After simplifying the inner fractions, we then directly find that <BM>{expression} = {ans}.</BM> However, this short-cut requires insights that are generally only obtained through lots of practice.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyDenominator, mergeFractions],
	feedback: { fields: { intermediate: [checkIntermediate] } },
})
