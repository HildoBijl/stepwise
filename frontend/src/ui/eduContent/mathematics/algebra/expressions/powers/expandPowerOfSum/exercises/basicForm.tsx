import { repeat } from '@step-wise/js-utils'
import { LocalizedList, Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.powers.expandPowerOfSum.exercises.basicForm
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
function TermsProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { e, t1, t2, terms, expression } = result.solution
	return <>
		<Par><Translation>Set up the terms that will appear in the final expansion. For this, take the two terms <M>{t1}</M> and <M>{t2}</M> from the original set of brackets, raise them to the right power, and multiply the outcomes with each other. Do this for all possible combinations of positive exponents that add up to <M>{e}</M> (the original exponent).</Translation></Par>
		<StepInputArea>
			<InputGroup>
				{terms.map((term, i) => <ExpressionInput key={i} fieldId={`term${i}`} prefix={<M>{term}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} />)}
			</InputGroup>
		</StepInputArea>
	</>
}

function TermsSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { e, terms, termsSimplified } = solution
	return <Par><Translation>We set up all the terms and simplify them as much as possible. This gives <BMList>
		{terms.map((term, i) => <BMPart key={i}>{term} = {termsSimplified[i]}{i === e ? '.' : ','}</BMPart>)}
	</BMList> These are the terms that will appear in our final expansion.
	</Translation></Par>
}

// Step 2.
function CoefficientsProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { e } = result.solution
	return <>
		<Par><Translation>Use Pascal's triangle to look up the multiplication coefficients for each of the terms.</Translation></Par>
		<StepInputArea>
			<InputGroup>
				{repeat(e + 1, i => <IntegerInput key={i} fieldId={`c${i}`} positive />)}
			</InputGroup>
		</StepInputArea>
	</>
}

function CoefficientsSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { e, coefficients } = solution
	return <Par><Translation>By looking up row <M>{e}</M> in Pascal's triangle, we can find the coefficients <LocalizedList items={coefficients.map(c => <M>{c}</M>)} />, respectively.</Translation></Par>
}

// Step 3.
function FinalAnswerProblem() {
	const result = useExerciseSolution<Solution>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Multiply each term with its respective coefficient, add everything up and simplify the outcome.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

function FinalAnswerSolution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, sum, ans } = solution
	return <Par><Translation>We take each of the terms, multiply them by their coefficient and add up all the results to obtain <BM>{expression} = {sum}.</BM> Simplifying the number products at every term gives the final result, <BM>{expression} = {ans}.</BM></Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [
		{ Problem: TermsProblem, Solution: TermsSolution },
		{ Problem: CoefficientsProblem, Solution: CoefficientsSolution },
		{ Problem: FinalAnswerProblem, Solution: FinalAnswerSolution },
	],
})
