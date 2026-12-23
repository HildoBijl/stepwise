import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveLinearEquation.exercises.withBrackets
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
	</>
}

// Step 1.
const expandBrackets = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Expand all brackets in the equation.</Translation></Par>
			<StepInputArea><EquationInput fieldId="expanded" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expanded } }: Content['Solution']) {
		return <Par><Translation>By expanding the brackets, the equation turns into <BM>{expanded}.</BM></Translation></Par>
	},
}

// Step 2.
const moveTerms = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all terms containing <M>{variables.x}</M> to one side, and all terms without <M>{variables.x}</M> to the other side.</Translation></Par>
			<StepInputArea><EquationInput fieldId="moved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, moved } }: Content['Solution']) {
		return <Par><Translation>If we move all terms with <M>{variables.x}</M> to the left and all terms without <M>{variables.x}</M> to the right, then we get <BM>{moved}.</BM></Translation></Par>
	},
}

// Step 3.
const mergeTerms = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Clean up both equation sides separately by merging terms together.</Translation></Par>
			<StepInputArea><EquationInput fieldId="cleaned" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, cleaned } }: Content['Solution']) {
		return <Par><Translation>On the left we merge terms with <M>{variables.x}</M> together, and on the right we simply add together the numbers. This results in <BM>{cleaned}.</BM></Translation></Par>
	},
}

// Step 4.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Solve the resulting equation for <M>{variables.x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, factor, solution, canCleanSolution, ans, equationInserted, sideValue } }: Content['Solution']) {
		return <Translation>
			<Par><Condition value={factor.toNumber() !== 1}><Condition.True>As usual when solving a product equation, we move the factor in front of <M>{variables.x}</M> (here <M>{factor}</M>) to the other side, where it will be divided by. This gives the solution <BM>{variables.x} = {solution}.</BM><Condition value={canCleanSolution}><Condition.True>This can still be simplified into <BM>{variables.x} = {ans}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Condition.True><Condition.False>Coincidentally the factor before the <M>{variables.x}</M> has already dropped out. As a result, we have already found the solution, <BM>{variables.x} = {ans}.</BM></Condition.False></Condition></Par>
			<Par>The last thing to do is to check the solution. Inserting it into the original equation gives <BM>{equationInserted}.</BM> Both sides reduce to <M>{sideValue}</M> which shows that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [expandBrackets, moveTerms, mergeTerms, solveEquation],
})
