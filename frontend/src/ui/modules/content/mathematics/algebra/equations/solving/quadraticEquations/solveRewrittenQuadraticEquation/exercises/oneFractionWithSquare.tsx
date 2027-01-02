import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { Problem } from '../../answers'

import { solveStandardForm, getCountFeedback } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.quadraticEquations.solveRewrittenQuadraticEquation.exercises.oneFractionWithSquare
type Content = StepExerciseComponentData<typeof definition>

// Step 1.
const bringToStandardForm = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Bring the equation to its standard form.</Translation></Par>
			<StepInputArea><EquationInput fieldId="standardForm" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, multiplied, expanded, merged, moved, divisor, standardForm } }: Content['Solution']) {
		return <Par><Translation>First we want to get <M>{variables.x}</M> out of any denominator. To do so, we multiply both sides of the equation by the denominator of the fraction. This gives us <BM>{multiplied}.</BM> Expanding all brackets turns this into <BM>{expanded}.</BM> Merging terms reduces this to <BM>{merged}.</BM> If we then move everything to the left, we find <BM>{moved}.</BM> <Condition value={divisor === 1}><Condition.True>This equation is already in its simplest form.</Condition.True><Condition.False>This equation can still be written simpler (optional) if we divide all terms by <M>{divisor}</M>. This results in <BM>{standardForm}.</BM></Condition.False></Condition></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [bringToStandardForm, solveStandardForm],
	feedback: { fields: { numSolutions: { defaultMessage: getCountFeedback } } },
})
