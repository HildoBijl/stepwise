import { expressionOperations } from '@step-wise/cas'
import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkSimplified } from './feedback'

const { multiplyNumeratorAndDenominator } = expressionOperations

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveMultiVariableLinearEquationWithFractions.exercises.extraFractionInNumerator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve it for <M>{variables.x}</M>. Simplify your result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const simplifyFraction = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Reduce the fraction of fractions into a single fraction. (Leave the rest of the equation unchanged.)</Translation></Par>
			<StepInputArea><EquationInput fieldId="simplified" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { b, variables, equation, simplified } }: Content['Solution']) {
		return <Par><Translation>The short-cut towards simplifying the fraction of fractions is multiplying the numerator and the denominator by <M>{variables.y}</M> and subsequently dividing them by <M>{variables.x}</M>. <Condition value={b > 0}><Condition.True>Through this,</Condition.True><Condition.False>Through this, and through the cancellation of minus signs,</Condition.False></Condition> the fraction reduces to <BM>{equation.left} = {multiplyNumeratorAndDenominator(equation.left, variables.y.divide(variables.x))} = {simplified.left}.</BM> By inserting this into the equation, we can write it as <BM>{simplified}.</BM></Translation></Par>
	},
}

// Step 2.
const removeFractions = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the equation such that it does not have any fractions anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="multiplied" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { simplified, multiplied } }: Content['Solution']) {
		return <Par><Translation>We multiply both sides of the equation by <M>{simplified.left.denominator}.</M> After canceling out factors, we remain with <BM>{multiplied}.</BM></Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting simplified equation for <M>{variables.x}</M>. Simplify your result as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, shifted, pulledOut, bracketFactor, ans } }: Content['Solution']) {
		return <Par><Translation>The equation is linear, so we take the default plan of approach. We move all terms with <M>{variables.x}</M> to one side and all terms without <M>{variables.x}</M> to the other side. In this case it's easier to bring <M>{variables.x}</M> to the right, such that <BM>{shifted}.</BM> Next, we pull <M>{variables.x}</M> out of brackets. This turns the above into <BM>{pulledOut}.</BM> Finally we divide both sides of the equation by <M>{bracketFactor}</M> to solve for <M>{variables.x}</M>. The result is <BM>{variables.x} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyFraction, removeFractions, solveEquation],
	feedback: { fields: { simplified: [checkSimplified] } },
})
