import { repeat } from '@step-wise/js-utils'
import { LocalizedList, Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.expressions.powers.expandPowerOfSum.exercises.basicForm
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Expand the brackets and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
const determineTerms = {
	Problem({ solution: { e, t1, t2, terms, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Set up the terms that will appear in the final expansion. For this, take the two terms <M>{t1}</M> and <M>{t2}</M> from the original set of brackets, raise them to the right power, and multiply the outcomes with each other. Do this for all possible combinations of positive exponents that add up to <M>{e}</M> (the original exponent).</Translation></Par>
			<StepInputArea>
				<InputGroup>
					{terms.map((term, i) => <ExpressionInput key={i} fieldId={`term${i}`} prefix={<M>{term}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} />)}
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { e, terms, termsSimplified } }: Content['Solution']) {
		return <Par><Translation>We set up all the terms and simplify them as much as possible. This gives <BMList>
			{terms.map((term, i) => <BMPart key={i}>{term} = {termsSimplified[i]}{i === e ? '.' : ','}</BMPart>)}
		</BMList> These are the terms that will appear in our final expansion.
		</Translation></Par>
	},
}

// Step 2.
const findCoefficients = {
	Problem({ solution: { e } }: Content['Problem']) {
		return <>
			<Par><Translation>Use Pascal's triangle to look up the multiplication coefficients for each of the terms.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					{repeat(e + 1, i => <IntegerInput key={i} fieldId={`c${i}`} positive />)}
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { e, coefficients } }: Content['Solution']) {
		return <Par><Translation>By looking up row <M>{e}</M> in Pascal's triangle, we can find the coefficients <LocalizedList items={coefficients.map(c => <M>{c}</M>)} />, respectively.</Translation></Par>
	},
}

// Step 3.
const combineTerms = {
	Problem({ solution: { expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Multiply each term with its respective coefficient, add everything up and simplify the outcome.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ division: false, roots: false }} validateDomainValue={validateWithVariables(expression.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { expression, sum, ans } }: Content['Solution']) {
		return <Par><Translation>We take each of the terms, multiply them by their coefficient and add up all the results to obtain <BM>{expression} = {sum}.</BM> Simplifying the number products at every term gives the final result, <BM>{expression} = {ans}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [determineTerms, findCoefficients, combineTerms],
})
