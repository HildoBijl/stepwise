import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par, Emp } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

// Definition.
const definition = exercises.mathematics.algebra.equations.manipulating.factors.moveEquationFactor.exercises.multiplication
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { factor, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Move the factor <M>{factor}</M> to the other side. (Also make sure that there are no fractions of fractions in the final result.)</Translation></Par>
		<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
	</>
}

// Step 1.
const multiplyBothSides = {
	Problem({ solution: { factor, equation } }: Content['Problem']) {
		return <>
			<Par><Translation><Emp>Multiply</Emp> both sides of the equation by <M>{factor}</M>. (After all, the factor <M>{factor}</M> is currently being <Emp>divided by</Emp>.)</Translation></Par>
			<StepInputArea><EquationInput fieldId="bothSidesChanged" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { equation, factor, bothSidesChanged } }: Content['Solution']) {
		return <Par><Translation>If we multiply both sides of the equation <M>{equation}</M> by the factor <M>{factor}</M>, then we directly wind up with <BM>{bothSidesChanged}.</BM></Translation></Par>
	},
}

// Step 2.
const cancelFactors = {
	Problem({ solution: { switchSides, equation } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the fraction on the <Condition value={switchSides}><Condition.True>left</Condition.True><Condition.False>right</Condition.False></Condition> side by canceling fraction factors where possible.</Translation></Par>
			<StepInputArea><EquationInput fieldId="ans" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(equation.collectVariables())} /></StepInputArea>
		</>
	},
	Solution({ solution: { factor, ans, ansCleaned, isFurtherSimplificationPossible } }: Content['Solution']) {
		return <Par><Translation>We can cancel out the factor <M>{factor}</M> on both sides of the fraction. This gives the result <BM>{ans}.</BM><Condition value={isFurtherSimplificationPossible}><Condition.True>Optionally, this can still be simplified to <BM>{ansCleaned}.</BM></Condition.True><Condition.False>This cannot be simplified further.</Condition.False></Condition></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [multiplyBothSides, cancelFactors],
})
