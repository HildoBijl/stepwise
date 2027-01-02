import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par, Emp } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkTermMovement } from './feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.terms.moveEquationTerm.examples.moveSingleTerm
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { equation, termToMove } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Move the term <M>{termToMove}</M> to the other side. Simplify the result as much as possible.</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
const changeBothSides = {
	Problem({ solution: { equation, positive, termToMove } }: Content['Problem']) {
		return <>
			<Par><Translation><Condition value={positive}><Condition.True><Emp>Subtract</Emp> the term <M>{termToMove}</M> from</Condition.True><Condition.False><Emp>Add</Emp> the term <M>{termToMove}</M> to</Condition.False></Condition> both sides of the equation. (After all, the term <M>{termToMove}</M> is currently being <Condition value={positive}><Condition.True><Emp>added</Emp></Condition.True><Condition.False><Emp>subtracted</Emp></Condition.False></Condition>.)</Translation></Par>
			<StepInputArea><EquationInput fieldId="bothSidesChanged" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { positive, termToMove, bothSidesChanged } }: Content['Solution']) {
		return <Par><Translation>If we <Condition value={positive}><Condition.True>subtract</Condition.True><Condition.False>add</Condition.False></Condition> <M>{termToMove}</M> on both sides, then we directly wind up with <BM>{bothSidesChanged}.</BM></Translation></Par>
	},
}

// Step 2.
const cancelTerms = {
	Problem({ solution: { termIsLeft, equation } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the expression on the <Condition value={!termIsLeft}><Condition.True>right</Condition.True><Condition.False>left</Condition.False></Condition> side by canceling sum terms where possible. Also apply any other potential simplifications.</Translation></Par>
			<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false, division: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { termToMove, ans, positive } }: Content['Solution']) {
		return <Par><Translation>Subsequently adding and subtracting <M>{termToMove}</M> has no effect, so these two terms can be canceled. We remain with <BM>{ans}.</BM> Note that <M>{termToMove}</M> has moved to the other side, and is now being <Condition value={positive}><Condition.True>subtracted</Condition.True><Condition.False>added</Condition.False></Condition>.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [changeBothSides, cancelTerms],
	feedback: { fields: { ans: [checkTermMovement] } },
})
