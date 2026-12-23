import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkForm } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.rational.multiplyAllEquationTerms.examples.multiplyTerms
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { equation, factor, variables } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Multiply all terms by <M>{factor}</M> and simplify each resulting term as much as possible.</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const multiplyBothSides = {
	Problem({ solution: { variables, factor } }: Content['Problem']) {
		return <>
			<Par><Translation>Multiply both sides of the equation by <M>{factor}</M>.</Translation></Par>
			<StepInputArea><EquationInput fieldId="form" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { factor, form } }: Content['Solution']) {
		return <Par><Translation>When we multiply a side of an equation by <M>{factor}</M> it is important to use brackets. Doing so results in <BM>{form}.</BM> Note that it does not matter if we put the multiplication on the left or on the right: this comes down to the same.</Translation></Par>
	},
}

// Step 2.
const expandBrackets = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Expand all the brackets that are present.</Translation></Par>
			<StepInputArea><EquationInput fieldId="expanded" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expandedIntermediate, expanded } }: Content['Solution']) {
		return <Par><Translation>To expand the brackets, we multiply each of the terms within brackets separately by the factor outside of the brackets. This gives <BM>{expandedIntermediate}.</BM> It is wise to already simplify the products a bit further, giving us <BM>{expanded}.</BM></Translation></Par>
	},
}

// Step 3.
const simplifyTerms = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify each of the resulting terms as much as possible.</Translation></Par>
			<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, ans, factor } }: Content['Solution']) {
		return <Par><Translation>The only thing left to do is simplifying the fractions by crossing out factors of <M>{variables.x!}</M>. We end up with <BM>{ans}.</BM> Note that every term has been multiplied individually by the factor <M>{factor}</M>.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [multiplyBothSides, expandBrackets, simplifyTerms],
	feedback: { fields: { form: [checkForm] } },
})
