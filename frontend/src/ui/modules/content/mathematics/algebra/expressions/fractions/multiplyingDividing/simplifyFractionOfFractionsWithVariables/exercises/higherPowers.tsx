import { gcd } from '@step-wise/math-tools'
import { M, BM } from '@step-wise/math-display'
import { CountingWord, Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.multiplyingDividing.simplifyFractionOfFractionsWithVariables.exercises.higherPowers
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the fraction <BM>{expression}.</BM> Simplify this fraction as much as possible. (Potential brackets do not have to be expanded.)</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const mergeFractions = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Write the fraction of fractions as a single fraction.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="singleFraction" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { flip, expression, fraction1, fraction2, singleFraction } }: Content['Solution']) {
		const flippedMultiplication = flip ? fraction2.multiply(fraction1.invert()) : fraction1.multiply(fraction2.invert())
		return <Par><Translation>When dividing by a fraction, we can also multiply by the inverse. This gives <BM>{expression} = {flippedMultiplication}.</BM> These two fractions can subsequently be merged together, multiplying the numerator by the numerator and the denominator by the denominator. This results in <BM>{flippedMultiplication} = {singleFraction}.</BM></Translation></Par>
	},
}

// Step 2.
const cancelFactors = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the resulting fraction as much as possible, canceling both numeric and variable factors.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { a, b, c, d, e, f, p, q, variables, expression, singleFraction, inBetween, ans } }: Content['Solution']) {
		const gcdValue = gcd(a * d, b * c)
		return <Par><Translation>We can merge number products<Condition value={gcdValue > 1}><Condition.True> and subsequently divide the numerator and the denominator by <M>{gcd(a * d, b * c)}</M></Condition.True></Condition>. This gives us <BM>{singleFraction} = {inBetween}.</BM> Next to that, we can cancel <CountingWord>{p}</CountingWord> factors of <M>\left({variables.x!.add(e).removeTrivial()}\right)</M> and <CountingWord>{q}</CountingWord> factors of <M>\left({variables.x!.add(f).removeTrivial()}\right)</M> from both sides. This results in <BM>{inBetween} = {ans}.</BM> This is as simplified as possible. Altogether, the final result is <BM>{expression} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [mergeFractions, cancelFactors],
})
