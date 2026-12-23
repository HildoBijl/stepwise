import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.brackets.expandBrackets.exercises.multipleTerms
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { expression } = solution
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Expand the brackets and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
function ExpandedProblem({ solution }: Content['Problem']) {
	const { sum, factor, expression } = solution
	return <>
		<Par><Translation>Take the factor outside of the bracket (here <M>{factor}</M>) and multiply it separately with each of the terms within the brackets (<M>{sum.terms[0]!}</M>, <M>{sum.terms[1]!}</M> and <M>{sum.terms[2]!}</M>).</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="expanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function ExpandedSolution({ solution }: Content['Solution']) {
	const { expression, expanded } = solution
	return <Par><Translation>If we set up the two multiplications, keeping any pluses/minuses in-between, we wind up with <BM>{expression} = {expanded}.</BM></Translation></Par>
}

// Step 2.
function NumbersMergedProblem({ solution }: Content['Problem']) {
	const { expression } = solution
	return <>
		<Par><Translation>Where possible, inside each term, merge products of numbers together into a single factor.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="numbersMerged" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function NumbersMergedSolution({ solution }: Content['Solution']) {
	const { expanded, numbersMerged } = solution
	return <Par><Translation>All three terms have a multiplication of two numbers. We can simplify all of them. This gives us <BM>{expanded} = {numbersMerged}.</BM></Translation></Par>
}

// Step 3.
function FinalAnswerProblem({ solution }: Content['Problem']) {
	const { expression } = solution
	return <>
		<Par><Translation>Where possible, inside each term, merge products of equal factors into a power.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FinalAnswerSolution({ solution }: Content['Solution']) {
	const { expression, variables, numbersMerged, ans } = solution
	return <Par><Translation>We can turn the multiplication of <M>{variables.x!}</M> with itself into <M>{variables.x!}^2</M>, and the multiplication of <M>{variables.x!}</M> with <M>{variables.x!}^2</M> becomes <M>{variables.x!}^3</M>. This turns the full expression into <BM>{numbersMerged} = {ans}.</BM> This is our final answer. In short, <M>{expression} = {ans}</M>.</Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: ExpandedProblem, Solution: ExpandedSolution },
		{ Problem: NumbersMergedProblem, Solution: NumbersMergedSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
})
