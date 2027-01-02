import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveLinearEquationWithFractions.exercises.oneFractionWithNumber
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
	</>
}

// Step 1.
const moveTerm = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Before starting, simplify the equation a bit by bringing the <M>{variables.c.stripSigns()}</M> to the other side and merging numbers together.</Translation></Par>
			<StepInputArea><EquationInput fieldId="termMoved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, switchSides, termMoved } }: Content['Solution']) {
		return <Par><Translation>By bringing the <M>{variables.c.stripSigns()}</M> to the <Condition value={switchSides}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> and <Condition value={variables.c.toNumber() > 0}><Condition.True>subtracting it from</Condition.True><Condition.False>adding it to</Condition.False></Condition> the <M>{variables.d}</M>, we get <BM>{termMoved}.</BM></Translation></Par>
	},
}

// Step 2.
const moveFactor = {
	Problem({ solution: { termMoved, switchSides, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move the factor <M>{termMoved[switchSides ? 'right' : 'left'].denominator}</M> to the other side to ensure there is no <M>{variables.x}</M> in any denominator anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="factorMoved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { termMoved, switchSides, factorMoved } }: Content['Solution']) {
		return <Par><Translation>The factor <M>{termMoved[switchSides ? 'right' : 'left'].denominator}</M> appears on the <Condition value={switchSides}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> as a multiplication. This turns the equation into <BM>{factorMoved}.</BM></Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting equation for <M>{variables.x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, switchSides, expanded, cleaned, factor, solution, canCleanSolution, ans, equationInserted, sideValue } }: Content['Solution']) {
		return <Translation>
			<Par>As usual when solving a linear equation, we first expand brackets. This turns the equation into <BM>{expanded}.</BM> The only term with <M>{variables.x}</M> is already on the <Condition value={switchSides}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> so we can keep it there. Moving all numbers to the <Condition value={switchSides}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> and pulling them together results in <BM>{cleaned}.</BM><Condition value={factor.toNumber() !== 1}><Condition.True>Dividing by <M>{factor}</M> gives us the solution <BM>{variables.x} = {solution}.</BM><Condition value={canCleanSolution}><Condition.True>This can still be simplified into <BM>{variables.x} = {ans}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Condition.True><Condition.False>Coincidentally the factor before the <M>{variables.x}</M> has already dropped out, so we have already found the solution, <BM>{variables.x} = {ans}.</BM></Condition.False></Condition></Par>
			<Par>The last thing to do is to check the solution. Inserting it into the original equation gives <BM>{equationInserted}.</BM> Both sides reduce to <M>{sideValue}</M> which shows that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [moveTerm, moveFactor, solveEquation],
})
