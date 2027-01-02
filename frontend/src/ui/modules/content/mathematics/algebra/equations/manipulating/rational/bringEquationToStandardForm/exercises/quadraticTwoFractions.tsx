import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.rational.bringEquationToStandardForm.examples.quadraticTwoFractions
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { equation, normalize, variables } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Bring this equation to the standard form and <Condition value={normalize}><Condition.True>normalize the result</Condition.True><Condition.False>ensure that the coefficients are all integers that are as small as possible</Condition.False></Condition>.</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const removeDenominators = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Make sure that <M>{variables.x!}</M> does not appear in any denominator anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="multiplied" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, multiplied } }: Content['Solution']) {
		return <Par><Translation>There are two fractions that have <M>{variables.x!}</M> in the denominator. To fix this, we multiply all terms by these denominators. This gives us <BM>{multiplied}.</BM></Translation></Par>
	},
}

// Step 2.
const expandBrackets = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Expand all brackets.</Translation></Par>
			<StepInputArea><EquationInput fieldId="expanded" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expanded } }: Content['Solution']) {
		return <Par><Translation>Expanding all brackets turns the equation into <BM>{expanded}.</BM></Translation></Par>
	},
}

// Step 3.
const moveTerms = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all terms to the left and merge similar terms together, minimizing the number of terms in the equation.</Translation></Par>
			<StepInputArea><EquationInput fieldId="moved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { merged, moved } }: Content['Solution']) {
		return <Par><Translation>It is slightly easier to first merge similar terms on both sides of the equation. This gives us <BM>{merged}.</BM> By subsequently moving all terms to the left and once more merging similar terms, we end up with <BM>{moved}.</BM></Translation></Par>
	},
}

// Step 4.
const simplifyCoefficients = {
	Problem({ solution: { variables, normalize } }: Content['Problem']) {
		return <>
			<Par><Translation>Make sure that the terms are sorted by decreasing power of <M>{variables.x!}</M>. On top of this, <Condition value={normalize}><Condition.True>normalize the equation</Condition.True><Condition.False>ensure that the coefficients are all integers that are as small as possible</Condition.False></Condition>.</Translation></Par>
			<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, normalize, divisor, ans } }: Content['Solution']) {
		return <Par><Translation>Note that in the previous step we already sorted the terms. The only thing that is left to do is clean up the coefficients. <Condition value={normalize}><Condition.True>To normalize the equation, we divide by the factor before the highest power of <M>{variables.x!}</M>. That is, we divide all terms by <M>{divisor}</M>. This results in <BM>{ans}.</BM> This is the normalized version of the equation.</Condition.True><Condition.False>Note that all coefficients of the equation have a factor in common. Specifically, we can divide them all by <M>{divisor}</M> without obtaining any fractions. Doing so will result in <BM>{ans}.</BM> This equation is as simplified as it can be.</Condition.False></Condition></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [removeDenominators, expandBrackets, moveTerms, simplifyCoefficients],
})
