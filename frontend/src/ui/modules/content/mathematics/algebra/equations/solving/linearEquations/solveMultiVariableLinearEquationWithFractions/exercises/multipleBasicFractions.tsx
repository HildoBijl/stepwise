import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveMultiVariableLinearEquationWithFractions.examples.multipleBasicFractions
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve it for <M>{variables.x}</M>. Simplify your result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const removeFractions = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite the equation such that it does not have any fractions anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="multiplied" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { factor1, factor2, multiplied } }: Content['Solution']) {
		return <Par><Translation>We multiply all terms with both <M>{factor1}</M> and <M>{factor2}</M>. For the first term, <M>{factor2}</M> disappears from the denominator, and the remaining factor is multiplied by <M>{factor1}</M>. For the other two terms, it is <M>{factor1}</M> that disappears from the denominator, and the remaining factors are multiplied by <M>{factor2}</M>. The result is <BM>{multiplied}.</BM></Translation></Par>
	},
}

// Step 2.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting simplified equation for <M>{variables.x}</M>. Simplify your result as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, merged, shifted, pulledOut, bracketFactor, ans } }: Content['Solution']) {
		return <Par><Translation>The equation is linear, so we take the default plan of approach. First we expand all brackets to get <BM>{merged}.</BM> We then move all terms with <M>{variables.x}</M> to one side and all terms without <M>{variables.x}</M> to the other side. That is, <M>{merged.right.terms[0]!.stripSigns()}</M> moves to the left and <M>{merged.left.terms[2]!.stripSigns()}</M> goes to the right. This gives <BM>{shifted}.</BM> Next, we pull <M>{variables.x}</M> out of brackets. This turns the above into <BM>{pulledOut}.</BM> Finally we divide both sides of the equation by <M>{bracketFactor}</M> to solve for <M>{variables.x}</M>. The result is <BM>{variables.x} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [removeFractions, solveEquation],
})
