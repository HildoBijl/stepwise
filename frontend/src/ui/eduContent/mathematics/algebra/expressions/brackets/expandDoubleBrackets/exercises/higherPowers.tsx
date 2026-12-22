import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkWrongBracketsExpanded } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.brackets.expandDoubleBrackets.exercises.higherPowers
type Content = StepExerciseComponentData<typeof definition>
type Solution = NonNullable<Content['Solution']['solution']>

// Main problem.
function Problem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Expand the brackets and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
function FirstExpandedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { factor1, factor2, expression } = result.solution
	return <>
		<Par><Translation>Expand the left set of brackets (here <M>{factor1}</M>) while keeping the right set of brackets (here <M>{factor2}</M>) intact. Treat the right set of brackets as a single number, which technically it is.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="firstExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FirstExpandedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, factor1, firstExpanded } = solution
	return <Par><Translation>We multiply each of the terms <M>{factor1.terms[0]!}</M> and <M>{factor1.terms[1]!}</M> in the left set of brackets by the full right brackets. This results in <BM>{expression} = {firstExpanded}.</BM></Translation></Par>
}

// Step 2.
function AllExpandedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Expand all remaining brackets.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="allExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function AllExpandedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { firstExpanded, allExpanded } = solution
	return <Par><Translation>Expanding the remaining brackets in the usual way results in <BM>{firstExpanded} = {allExpanded}.</BM></Translation></Par>
}

// Step 3.
function FinalAnswerProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { variables, expression } = result.solution
	return <>
		<Par><Translation>Merge similar terms (with equal power of <M>{variables.x!}</M>) together to simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FinalAnswerSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { jointFactor, expression, allExpanded, ans, xFactors, xFactorsMerged } = solution
	return <Par><Translation>There are two terms that have <M>{jointFactor}</M> as a factor, being <M>{xFactors[0]!}</M> and <M>{xFactors[1]!}</M>. Together these can be written as <M>{xFactorsMerged}</M>. The resulting expression then becomes <BM>{allExpanded} = {ans}.</BM> This is our final answer. In short, <M>{expression} = {ans}</M>.</Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: FirstExpandedProblem, Solution: FirstExpandedSolution },
		{ Problem: AllExpandedProblem, Solution: AllExpandedSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
	feedback: { fields: { firstExpanded: [checkWrongBracketsExpanded] } },
})
