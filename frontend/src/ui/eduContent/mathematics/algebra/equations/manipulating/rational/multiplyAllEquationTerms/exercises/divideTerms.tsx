import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkForm } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.rational.multiplyAllEquationTerms.examples.divideTerms
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { equation, factor, variables } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Divide all terms by <M>{factor}</M> and simplify each resulting term as much as possible.</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const divideBothSides = {
	Problem({ solution: { variables, factor } }: Content['Problem']) {
		return <>
			<Par><Translation>Divide both sides of the equation by <M>{factor}</M>.</Translation></Par>
			<StepInputArea><EquationInput fieldId="form" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { factor, form } }: Content['Solution']) {
		return <Par><Translation>When we divide a side of an equation by <M>{factor}</M> it is important to put the entire original expression in the numerator (above). Doing so results in <BM>{form}.</BM></Translation></Par>
	},
}

// Step 2.
const splitFractions = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Split up all fractions into separate fractions, so that there is no sum in any numerator anymore.</Translation></Par>
			<StepInputArea><EquationInput fieldId="expanded" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { expanded } }: Content['Solution']) {
		return <Par><Translation>When splitting up a fraction, we divide every term in the numerator (above) separately by the entire denominator (below). This turns the equation into <BM>{expanded}.</BM></Translation></Par>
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
	Solution({ solution: { variables, ansIntermediate, ans, factor } }: Content['Solution']) {
		return <Par><Translation>First we can cancel out any shared numerical factors. This gets us <BM>{ansIntermediate}.</BM> If we then also cross out factors of <M>{variables.x!}</M>, we end up with <BM>{ans}.</BM> Note that every term has been divided individually by the factor <M>{factor}</M>.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [divideBothSides, splitFractions, simplifyTerms],
	feedback: { fields: { form: [checkForm] } },
})
