import { last } from '@step-wise/js-utils'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.powers.simplifyProductOfPowers.exercises.productOfPowerOfPower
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
function PowersReducedProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Turn the power of a power into a single power.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="powersReduced" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function PowersReducedSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, powersReducedStep, powersReduced } = solution
	return <Par><Translation>We can pull the outer power in <M>{expression.find(exp => exp.isPower() && exp.base.isPower())!}</M> into the exponent, where it becomes a multiplication <M>{powersReducedStep.find(exp => exp.isPower() && exp.exponent.isProduct())!}</M> (rule 3), which in turn becomes <M>{last(powersReduced.find(exp => exp.isProduct())!.factors)!}</M>. So we may write <BM>{expression} = {powersReduced}.</BM></Translation></Par>
}

// Step 2.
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
	const { expression, powersMergedStep, ans } = solution
	return <Par><Translation>The two powers have the same base, so we may merge them together. When we do, we have to add up the exponents (rule 1). This turns the expression into <M>{powersMergedStep}</M>, which can be simplified further to the final result, <BM>{expression} = {ans}.</BM></Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: PowersReducedProblem, Solution: PowersReducedSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
})
