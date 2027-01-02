import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkSimplified } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveMultiVariableLinearEquationWithFractions.exercises.extraFractionInDenominator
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
			<StepInputArea><EquationInput fieldId="simplified" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, equation, simplified } }: Content['Solution']) {
		return <Par><Translation>The short-cut towards simplifying the fraction of fractions is multiplying the numerator and the denominator by both <M>{variables.w}</M> and <M>{variables.x}</M>. This turns the fraction into <BM>{equation.left} = {simplified.left}.</BM> By inserting this into the equation, we can write it as <BM>{simplified}.</BM></Translation></Par>
	},
}

// Step 2.
const removeFractions = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the equation such that it does not have any fractions anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="multiplied" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { simplified, multiplied } }: Content['Solution']) {
		return <Par><Translation>We multiply both sides of the equation by both <M>{simplified.left.denominator}</M> and <M>{simplified.right.denominator}</M>. After canceling out factors, we remain with <BM>{multiplied}.</BM></Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting simplified equation for <M>{variables.x}</M>. Simplify your result as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expanded, termToMove, shifted, pulledOut, bracketFactor, ans } }: Content['Solution']) {
		return <Par><Translation>The equation is linear, so we take the default plan of approach. First we expand all brackets to get <BM>{expanded}.</BM> We then move all terms with <M>{variables.x}</M> to one side and all terms without <M>{variables.x}</M> to the other side. That is, <M>{termToMove.stripSigns()}</M> moves to the left, such that <BM>{shifted}.</BM> Next, we pull <M>{variables.x}</M> out of brackets. This turns the above into <BM>{pulledOut}.</BM> Finally we divide both sides of the equation by <M>{bracketFactor}</M> to solve for <M>{variables.x}</M>. The result is <BM>{variables.x} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [simplifyFraction, removeFractions, solveEquation],
	feedback: { fields: { simplified: [checkSimplified] } },
})
