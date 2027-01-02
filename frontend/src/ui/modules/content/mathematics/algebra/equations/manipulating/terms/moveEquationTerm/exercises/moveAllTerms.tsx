import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkTermMovement } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.terms.moveEquationTerm.exercises.moveAllTerms
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { equation, toLeft } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Move all terms to the <Condition value={toLeft}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> side. Simplify the result as much as possible.</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
const changeBothSides = {
	Problem({ solution: { equation, termsToMove } }: Content['Problem']) {
		return <>
			<Par><Translation><Condition value={termsToMove[0]!.isMinus()}><Condition.True>Add the term <M>{termsToMove[0]!.stripSigns()}</M> to</Condition.True><Condition.False>Subtract the term <M>{termsToMove[0]!.stripSigns()}</M> from</Condition.False></Condition> both sides of the equation. Then also <Condition value={termsToMove[1]!.isMinus()}><Condition.True>add the term <M>{termsToMove[1]!.stripSigns()}</M> to</Condition.True><Condition.False>subtract the term <M>{termsToMove[1]!.stripSigns()}</M> from</Condition.False></Condition> both sides of the equation.</Translation></Par>
			<StepInputArea><EquationInput fieldId="bothSidesChanged" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { bothSidesChanged } }: Content['Solution']) {
		return <Par><Translation>Doing as requested turns the equation into <BM>{bothSidesChanged}.</BM></Translation></Par>
	},
}

// Step 2.
const cancelTerms = {
	Problem({ solution: { toLeft, equation } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the expression on the <Condition value={toLeft}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> side by canceling sum terms where possible.</Translation></Par>
			<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { toLeft, ans } }: Content['Solution']) {
		return <Par><Translation>By canceling terms, we see that everything on the <Condition value={toLeft}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> side of the equation reduces to zero. We are left with <BM>{ans}.</BM> Note that all terms have indeed been moved to the <Condition value={toLeft}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition>. The <Condition value={toLeft}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> side has nothing (zero) left.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [changeBothSides, cancelTerms],
	feedback: { fields: { ans: [checkTermMovement] } },
})
