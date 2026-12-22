import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.powers.simplifyProductOfPowers.exercises.productOfPowerOfProduct
type Content = StepExerciseComponentData<typeof definition>
type Solution = NonNullable<Content['Solution']['solution']>

// Main problem.
function Problem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Expand brackets and merge powers to simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
function BracketsExpandedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Expand the outer brackets by pulling the power into the brackets. Use new brackets where needed.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="bracketsExpanded" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function BracketsExpandedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, bracketsExpanded } = solution
	return <Par><Translation>When we pull the exponent into the brackets (rule 2) we must apply them to every factor separately. This results in <BM>{expression} = {bracketsExpanded}.</BM></Translation></Par>
}

// Step 2.
function NumbersSimplifiedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Simplify all products and powers of numbers.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="numbersSimplified" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function NumbersSimplifiedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { bracketsExpanded, numbersSimplified } = solution
	const numberFactors = bracketsExpanded.find(exp => exp.isProduct())!.factors.filter(factor => factor.isNumeric())
	return <Par><Translation>The numbers in the expression are <M>{numberFactors[0]!}</M> and <M>{numberFactors[1]!}</M>. Their product equals <M>{numbersSimplified.find(exp => exp.isNumeric())!}</M> which turns the expression into <BM>{bracketsExpanded} = {numbersSimplified}.</BM></Translation></Par>
}

// Step 3.
function FinalAnswerProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Merge the product of the powers into a single power and simplify the resulting exponent.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FinalAnswerSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, powersMerged, ans } = solution
	return <Par><Translation>The two powers have the same base, so we may merge them together. When we do, we have to add up the exponents (rule 1). This turns the expression into <M>{powersMerged}</M>, which can be simplified further to the final result, <BM>{expression} = {ans}.</BM></Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: BracketsExpandedProblem, Solution: BracketsExpandedSolution },
		{ Problem: NumbersSimplifiedProblem, Solution: NumbersSimplifiedSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
})
