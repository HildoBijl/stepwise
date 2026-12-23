import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkTermsMoved, checkPulledOut } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.linearEquations.solveMultiVariableLinearEquation.exercises.withBrackets
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve it for <M>{variables.x}</M>.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const expandBrackets = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>First expand the brackets in the equation. (Leave the rest unchanged.)</Translation></Par>
			<StepInputArea><EquationInput fieldId="bracketsExpanded" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { equation, bracketsExpanded } }: Content['Solution']) {
		return <Par><Translation>To expand the brackets, we multiply <M>{equation.left.factors[0]!.terms[0]!}</M> and <M>{equation.left.factors[0]!.terms[1]!}</M> separately by <M>{equation.left.factors[1]!}</M>. This turns the equation into <BM>{bracketsExpanded}.</BM></Translation></Par>
	},
}

// Step 2.
const moveTerms = {
	Problem({ solution: { x, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all terms with <M>{x}</M> to one side of the equation, and all terms without <M>{x}</M> to the other side.</Translation></Par>
			<StepInputArea><EquationInput fieldId="termsMoved" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { bracketsExpanded, termsMoved } }: Content['Solution']) {
		return <Par><Translation>We move <M>{bracketsExpanded.right.terms[0]!.stripSigns()}</M> to the left and <M>{bracketsExpanded.left.terms[1]!.stripSigns()}</M> to the right. This gives us <BM>{termsMoved}.</BM></Translation></Par>
	},
}

// Step 3.
const factorOutVariable = {
	Problem({ solution: { x, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Pull <M>{x}</M> outside of brackets. Leave the rest of the equation unchanged.</Translation></Par>
			<StepInputArea><EquationInput fieldId="pulledOut" preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, termsMoved, bracketTerm, pulledOut } }: Content['Solution']) {
		return <Par><Translation>To pull <M>{x}</M> outside of brackets, we must write <M>{termsMoved.left}</M> as <M>{x}\cdot\left(\ldots\right)</M>. This tells us that there should be <M>{bracketTerm}</M> between the brackets. In this way we can rewrite the equation as <BM>{pulledOut}.</BM></Translation></Par>
	},
}

// Step 4.
const solveEquation = {
	Problem({ solution: { x, variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move the factor between brackets to the other side, to solve for <M>{x}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{x}=</M>} fullWidth preset="algebra" features={{ roots: false, powers: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, bracketTerm, ans, equationWithSolution, equationWithSolutionMergedFractions, equationWithSolutionExpandedBrackets } }: Content['Solution']) {
		return <Translation>
			<Par>If we divide both sides by <M>{bracketTerm}</M>, then on the left the factor between brackets disappears. We only remain with <M>{x}</M>, meaning that we have indeed solved the equation for <M>{x}</M>! The final result is <BM>{x} = {ans}.</BM> Of course this solution can also be written in other ways, but small variations in notation are not relevant here.</Par>
			<Par>A final recommended step is to check the solution. If we literally insert the solution into the original equation, we get <BM>{equationWithSolution}.</BM> We can write each side as one large fraction to get <BM>{equationWithSolutionMergedFractions}.</BM> Subsequently expanding brackets and canceling sum terms turns this into <BM>{equationWithSolutionExpandedBrackets}.</BM> Note that both sides have reduced to the same. This means that our solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [expandBrackets, moveTerms, factorOutVariable, solveEquation],
	feedback: { fields: { termsMoved: [checkTermsMoved], pulledOut: [checkPulledOut] } },
})
