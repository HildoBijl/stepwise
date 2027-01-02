import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkCommonDenominator } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.addFractionsWithVariables.examples.twoFractions
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Write this as a single fraction and simplify the numerator as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const equalizeDenominators = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite both fractions to ensure that they have the same denominator.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="sameDenominator" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expression, fractions, sameDenominator } }: Content['Solution']) {
		return <Par><Translation>The first fraction is multiplied above and below by the denominator of the second fraction, being <M>{fractions[1]!.denominator}</M>. The second fraction is multiplied above and below by the denominator of the first fraction, being <M>{fractions[0]!.denominator}</M>. This results in <BM>{expression} = {sameDenominator}.</BM></Translation></Par>
	},
}

// Step 2.
const expandBrackets = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify all numerators as much as possible, including expanding brackets.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="bracketsExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { sameDenominator, bracketsExpanded } }: Content['Solution']) {
		return <Par><Translation>Using the default rules of expanding brackets, we wind up with <BM>{sameDenominator} = {bracketsExpanded}.</BM></Translation></Par>
	},
}

// Step 3.
const mergeFractions = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Add up the two like fractions and simplify the numerator as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expression, bracketsExpanded, ans, ansCleaned, isFurtherSimplificationPossible } }: Content['Solution']) {
		return <Par><Translation>Adding up the two fractions using the default rule, and merging similar terms, gives <BM>{bracketsExpanded} = {ans}.</BM> The numerator here is as simplified as possible. Altogether, the final result is <BM>{expression} = {ans}.</BM><Condition value={isFurtherSimplificationPossible}><Condition.True>Optionally, this can still be simplified further, written as <BM>{expression} = {ansCleaned}.</BM></Condition.True></Condition></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [equalizeDenominators, expandBrackets, mergeFractions],
	feedback: { fields: { sameDenominator: [checkCommonDenominator], bracketsExpanded: [checkCommonDenominator] } },
})
