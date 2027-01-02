import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveLinearEquationWithFractions.exercises.twoFractionsWithVariable
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
	</>
}

// Step 1.
const moveFactor = {
	Problem({ solution: { equation, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move both the factor <M>{equation.left.denominator}</M> and the factor <M>{equation.right.denominator}</M> to the other side to ensure there is no <M>{variables.x}</M> in any denominator anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="factorMoved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { equation, factorMoved } }: Content['Solution']) {
		return <Par><Translation>The factor <M>{equation.left.denominator}</M> appears on the right as a multiplication, and similarly the factor <M>{equation.right.denominator}</M> appears on the left as a multiplication. This turns the equation into <BM>{factorMoved}.</BM></Translation></Par>
	},
}

// Step 2.
const expandBrackets = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Expand the double brackets on both sides to make sure there are no brackets left.</Translation></Par>
			<StepInputArea><EquationInput fieldId="expanded" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expanded } }: Content['Solution']) {
		return <Par><Translation>To get rid of the double brackets, we multiply each term from the left brackets separately with each term from the right brackets. And we do this for both sides. Out comes <BM>{expanded}.</BM></Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Note that the term <M>{variables.x}^2</M> cancels on both sides of the equation. Solve the remaining equation for <M>{variables.x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, termMoved, cleaned, factor, solution, canCleanSolution, ans, equationInserted, sideValue } }: Content['Solution']) {
		return <Translation>
			<Par>We follow the default approach. Moving everything with <M>{variables.x}</M> to the left and everything without <M>{variables.x}</M> to the right gives <BM>{termMoved}.</BM> Merging terms to clean up the equation reduces it to <BM>{cleaned}.</BM><Condition value={factor.toNumber() !== 1}><Condition.True>Dividing by <M>{factor}</M> gives us the solution <BM>{variables.x} = {solution}.</BM><Condition value={canCleanSolution}><Condition.True>This can still be simplified into <BM>{variables.x} = {ans}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Condition.True><Condition.False>Coincidentally the factor before the <M>{variables.x}</M> has already dropped out, so we have already found the solution, <BM>{variables.x} = {ans}.</BM></Condition.False></Condition></Par>
			<Par>The last thing to do is to check the solution. Inserting it into the original equation gives <BM>{equationInserted}.</BM> Both sides reduce to <M>{sideValue}</M> which shows that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [moveFactor, expandBrackets, solveEquation],
})
