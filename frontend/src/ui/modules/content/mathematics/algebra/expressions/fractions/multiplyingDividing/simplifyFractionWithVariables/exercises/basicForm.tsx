import { M, BM } from '@step-wise/math-display'
import { CountingWord, Translation } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.multiplyingDividing.simplifyFractionWithVariables.examples.basicForm
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the fraction <BM>{expression}.</BM> Simplify this fraction as much as possible. (Potential brackets do not have to be expanded.)</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const simplifyNumbers = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Focus on the numeric factors first. Simplify these as much as possible, leaving the rest as is.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="numericSimplified" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { b, numericPartOriginal, numericPart, expression, numericSimplified } }: Content['Solution']) {
		return <Par><Translation>The numbers inside the fraction equal <M>{numericPartOriginal}</M>. We can divide both the numerator and the denominator by <M>{b}</M>, which leaves us with <M>{numericPart}</M>. Writing this together with the (unchanged) variable factors, we get <BM>{expression} = {numericSimplified}.</BM></Translation></Par>
	},
}

// Step 2.
const cancelFactors = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Cancel all possible variable factors, to further simplify the fraction.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { d, variables, expression, numericSimplified, ans } }: Content['Solution']) {
		return <Par><Translation>We can cancel <CountingWord>{d}</CountingWord> factors of <M>{variables.x!}</M> from both the numerator and the denominator, resulting in <BM>{numericSimplified} = {ans}.</BM> This is as simplified as possible. Altogether, the final result is <BM>{expression} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyNumbers, cancelFactors],
})
