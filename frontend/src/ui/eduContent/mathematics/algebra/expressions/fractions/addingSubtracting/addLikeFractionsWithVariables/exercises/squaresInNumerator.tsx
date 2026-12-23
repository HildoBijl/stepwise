import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.addLikeFractionsWithVariables.exercises.squaresInNumerator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Write this as a single fraction and simplify the numerator as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const mergeFractions = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Apply the rule for adding/subtracting fractions to write the expression as a single fraction. Use brackets where needed.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="singleFraction" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expression, singleFraction } }: Content['Solution']) {
		return <Par><Translation>The two fractions have equal denominators. This means that, to add/subtract these fractions, we may directly add/substract the numerators, leaving the denominator as is. This results in <BM>{expression} = {singleFraction}.</BM></Translation></Par>
	},
}

// Step 2.
const expandBrackets = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Expand all brackets in the numerator.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="bracketsExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { singleFraction, bracketsExpanded } }: Content['Solution']) {
		return <Par><Translation>Using the default rules of expanding brackets, we wind up with <BM>{singleFraction} = {bracketsExpanded}.</BM></Translation></Par>
	},
}

// Step 3.
const mergeTerms = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the numerator as much as possible by merging similar terms together.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expression, bracketsExpanded, ans, ansCleaned, isFurtherSimplificationPossible } }: Content['Solution']) {
		return <Par><Translation>Merging all terms with <M>{variables.x!}</M> together, as well as all terms with <M>{variables.x!}^2</M>, we find <BM>{bracketsExpanded} = {ans}.</BM> The numerator here is as simplified as possible. Altogether, the final result is <BM>{expression} = {ans}.</BM><Condition value={isFurtherSimplificationPossible}><Condition.True>Optionally, this can still be simplified further, written as <BM>{expression} = {ansCleaned}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [mergeFractions, expandBrackets, mergeTerms],
})
