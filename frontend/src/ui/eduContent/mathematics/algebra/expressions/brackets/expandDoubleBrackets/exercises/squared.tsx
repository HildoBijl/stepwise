import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par, SubHead } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkBracketProduct } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.brackets.expandDoubleBrackets.exercises.squared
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
function MultiplicationProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Use the definition of the square to rewrite <M>{expression}</M> as a multiplication <M>\left(\ldots\right)\left(\ldots\right)</M> without any square outside the brackets.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="multiplication" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function MultiplicationSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, multiplication } = solution
	return <Par><Translation>A square simply means an expression multiplied by itself. So we can write <BM>{expression} = {multiplication}.</BM></Translation></Par>
}

// Step 2.
function FirstExpandedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Expand the left set of brackets, while keeping the right set of brackets intact. Treat the right set of brackets as a single number, which technically it is.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="firstExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FirstExpandedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { factor, multiplication, firstExpanded } = solution
	return <Par><Translation>We multiply each of the terms <M>{factor.terms[0]!}</M> and <M>{factor.terms[1]!}</M> in the left set of brackets by the full right brackets. This results in <BM>{multiplication} = {firstExpanded}.</BM></Translation></Par>
}

// Step 3.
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

// Step 4.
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
	return <Translation>
		<Par>There are two terms that have <M>{jointFactor}</M> as a factor, being <M>{xFactors[0]!}</M> and again <M>{xFactors[1]!}</M>. Together these can be written as <M>{xFactorsMerged}</M>. The resulting expression then becomes <BM>{allExpanded} = {ans}.</BM> This is our final answer. In short, <M>{expression} = {ans}</M>.</Par>
		<SubHead sx={undefined}>Short-cut</SubHead>
		<Par>There is a possible short-cut for this question. A square of a sum, like <M>\left(a+b\right)^2</M>, always comes out as <M>a^2 + 2ab + b^2</M>. Using this knowledge, we could have also directly seen that <BM>{expression} = {ans}.</BM></Par>
	</Translation>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: MultiplicationProblem, Solution: MultiplicationSolution },
		{ Problem: FirstExpandedProblem, Solution: FirstExpandedSolution },
		{ Problem: AllExpandedProblem, Solution: AllExpandedSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
	feedback: { fields: { firstExpanded: [checkBracketProduct] } },
})
