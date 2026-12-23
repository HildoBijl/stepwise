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
const definition = exercises.mathematics.algebra.equations.solving.elementaryEquations.solveMultiVariableProductEquation.examples.inNumerator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const isolateVariable = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all factors on the side of <M>{variables.x}</M> to the other side, except <M>{variables.x}</M> itself.</Translation></Par>
			<StepInputArea><EquationInput fieldId="isolated" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, factor1, factor2, isolated } }: Content['Solution']) {
		return <Par><Translation>We move the factor <M>{factor1}</M> to the other side, where it turns into a multiplication. Similarly, we move the factor <M>{factor2}</M> to the other side, where it turns into a division. All together, we wind up with <BM>{isolated}.</BM> Note that <M>{x}</M> has been isolated.</Translation></Par>
	},
}

// Step 2.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the result for <M>{variables.x}</M> as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { canSimplifyFraction, x, ans } }: Content['Solution']) {
		return <Par><Translation>Merging repeated multiplications into squares<Condition value={canSimplifyFraction}><Condition.True>, as well as simplifying all the numbers,</Condition.True><Condition.False>{null}</Condition.False></Condition> turns the solution into <BM>{x} = {ans}.</BM> It is not possible to simplify this any further.</Translation></Par>
	},
}

// Step 3.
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
	steps: [isolateVariable, solveEquation, checkSolution],
	feedback: { fields: { checkLeft: [checkBalance], checkRight: [checkBalance] } },
})
