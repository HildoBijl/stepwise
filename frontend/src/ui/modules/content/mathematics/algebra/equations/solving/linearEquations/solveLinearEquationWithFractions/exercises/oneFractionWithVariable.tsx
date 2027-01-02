import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveLinearEquationWithFractions.exercises.oneFractionWithVariable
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
	Problem({ solution: { equation, switchSides, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move the factor <M>{equation[switchSides ? 'right' : 'left'].denominator}</M> to the other side to ensure there is no <M>{variables.x}</M> in any denominator anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="factorMoved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { equation, switchSides, factorMoved } }: Content['Solution']) {
		return <Par><Translation>The factor <M>{equation[switchSides ? 'right' : 'left'].denominator}</M> appears on the <Condition value={switchSides}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> as a multiplication. This turns the equation into <BM>{factorMoved}.</BM></Translation></Par>
	},
}

// Step 2.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting equation for <M>{variables.x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, expanded, termMoved, cleaned, factor, solution, canCleanSolution, ans, equationInserted, sideValue } }: Content['Solution']) {
		return <Translation>
			<Par>As usual when solving a linear equation, we first expand brackets. This turns the equation into <BM>{expanded}.</BM> Moving everything with <M>{variables.x}</M> to the left and everything without <M>{variables.x}</M> to the right gives <BM>{termMoved}.</BM> Merging terms to clean up the equation reduces it to <BM>{cleaned}.</BM><Condition value={factor.toNumber() !== 1}><Condition.True>Dividing by <M>{factor}</M> gives us the solution <BM>{variables.x} = {solution}.</BM><Condition value={canCleanSolution}><Condition.True>This can still be simplified into <BM>{variables.x} = {ans}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Condition.True><Condition.False>Coincidentally the factor before the <M>{variables.x}</M> has already dropped out, so we have already found the solution, <BM>{variables.x} = {ans}.</BM></Condition.False></Condition></Par>
			<Par>The last thing to do is to check the solution. Inserting it into the original equation gives <BM>{equationInserted}.</BM> Both sides reduce to <M>{sideValue}</M> which shows that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [moveFactor, solveEquation],
})
