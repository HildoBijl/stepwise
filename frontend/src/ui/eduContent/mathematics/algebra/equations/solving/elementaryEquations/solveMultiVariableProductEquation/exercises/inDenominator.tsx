import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkBalance } from '../../feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.elementaryEquations.solveMultiVariableProductEquation.examples.inDenominator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const moveFactor = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move the factor <M>{variables.x}</M> to the other side of the equation.</Translation></Par>
			<StepInputArea><EquationInput fieldId="moved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, moved } }: Content['Solution']) {
		return <Par><Translation>Because <M>{variables.x}</M> was divided by, on the other side it will be multiplied by. This gives <BM>{moved}.</BM> Note that <M>{variables.x}</M> is not in a denominator anymore.</Translation></Par>
	},
}

// Step 2.
const isolateVariable = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all factors on the side of <M>{variables.x}</M> to the other side, except <M>{variables.x}</M> itself.</Translation></Par>
			<StepInputArea><EquationInput fieldId="isolated" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { factor, x, isolated } }: Content['Solution']) {
		return <Par><Translation>We move the factor <M>{factor}</M> to the other side, where it turns into a division. This results in <BM>{isolated}.</BM> Note that <M>{x}</M> has been isolated.</Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the result for <M>{variables.x}</M> as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, fractionGcd, canSimplifyFraction, ans } }: Content['Solution']) {
		return <Par><Translation><Condition value={canSimplifyFraction}><Condition.True>It is still possible to cancel some factors within the numbers of the fraction. Dividing both the numerator and the denominator by <M>{fractionGcd}</M> results in <BM>{x} = {ans}.</BM></Condition.True><Condition.False>This time it is not possible to simplify the fraction any further. So we remain with the final result, <BM>{x} = {ans}.</BM></Condition.False></Condition></Translation></Par>
	},
}

// Step 4.
const checkSolution = {
	Problem({ solution: { variables, equation } }: Content['Problem']) {
		return <>
			<Par><Translation>Check the solution for <M>{variables.x}</M>: insert it into the original equation and simplify each side as much as possible.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<ExpressionInput fieldId="checkLeft" prefix={<M>{equation.left}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} />
					<ExpressionInput fieldId="checkRight" prefix={<M>{equation.right}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, ans, equationWithSolution, equationWithSolutionCleaned } }: Content['Solution']) {
		return <Translation>
			<Par>We can directly insert <M>{x} = {ans}</M> into the equation. This results in <BM>{equationWithSolution}.</BM> Simplifying the fraction within the fraction, as well as canceling fraction factors, reduces this to <BM>{equationWithSolutionCleaned}.</BM> Since both sides of the equation reduce to the same outcome, the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [moveFactor, isolateVariable, solveEquation, checkSolution],
	feedback: { fields: { checkLeft: [checkBalance], checkRight: [checkBalance] } },
})
