import { Translation, useTextTranslation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkFactorization } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.expressions.brackets.pullFactorOutOfBrackets.exercises.threeTerms
type Content = StepExerciseComponentData<typeof definition>
type Solution = NonNullable<Content['Solution']['solution']>

// Main problem.
function Problem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression, factor } = result.solution
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Pull a factor <M>{factor}</M> out of brackets and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
function StartingFormProblem() {
	const result = useExerciseSolution<Solution>()
	const factor = useTextTranslation({ group: ['equationText'], id: 'factor', source: 'Factor' })
	const originalExpression = useTextTranslation({ group: ['equationText'], id: 'originalExpression', source: 'Original expression' }).replace(' ', '\\ ')
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Write the expression in the standard starting form <M>\rm({originalExpression}) = \rm({factor}) \cdot \left(\frac(\rm({originalExpression}))(\rm({factor}))\right)</M>.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="startingForm" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function StartingFormSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, factor } = solution
	return <Par><Translation>If we write the expression in the starting form for pulling a factor out of backets, we get <BM>{expression} = {factor} \cdot \left(\frac({expression})({factor})\right).</BM></Translation></Par>
}

// Step 2.
function SplitUpProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Split the fraction up into separate fractions: one for each term. (Keep the multiplication around it as is.)</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="splitUp" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function SplitUpSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, factor, splitUp } = solution
	return <Par><Translation>To split up the fraction, we must divide each of the terms in the numerator separately by the denominator. This gives <BM>{factor} \cdot \left(\frac({expression})({factor})\right) = {splitUp}.</BM></Translation></Par>
}

// Step 3.
function FinalAnswerProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Simplify each of the fractions within the brackets as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FinalAnswerSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, splitUp, ans } = solution
	return <Par><Translation>By canceling factors within each fraction, we can turn all fractions into fractionless terms. The result is <BM>{splitUp} = {ans}.</BM> This is our final answer. In short, <M>{expression} = {ans}</M>.</Translation></Par>
}

// Step 4.
function CheckProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { ans } = result.solution
	return <>
		<Par><Translation>Check your result by expanding the brackets and simplifying the result. Verify that this is indeed the expression we started with.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="check" prefix={<M>{ans}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(ans.collectVariables())} /></StepInputArea>
	</>
}

function CheckSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, ans } = solution
	return <Par><Translation>If we expand the brackets in our final result, we get <BM>{ans} = {expression}.</BM> This is indeed what we started with, so our solution is correct.</Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: StartingFormProblem, Solution: StartingFormSolution },
		{ Problem: SplitUpProblem, Solution: SplitUpSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
		{ Problem: CheckProblem, Solution: CheckSolution },
	],
	feedback: { fields: { startingForm: [checkFactorization], splitUp: [checkFactorization], ans: [checkFactorization] } },
})
