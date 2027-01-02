import { exercises } from '@step-wise/exercises'
import { Translation } from '@step-wise/i18n'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'

import { createMathematicsMonoExerciseComponent } from 'ui/eduTools/exercises/createMathematicsMonoExerciseComponent'

// Definition.
const enterExpression = exercises.mathematics.inputs.enterExpression.exercises.enterExpression
type Content = MonoExerciseComponentData<typeof enterExpression>

// Problem.
function Problem({ parameters: { expression } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Enter the expression <M>{expression}</M> exactly as shown.</Translation></p>
		<ExpressionInput fieldId="ans" fullWidth prefix={<M>{expression} =</M>} label={<Translation id="label">Enter the expression here</Translation>} features={{ accents: true, greek: true }} validateDomainValue={validateWithVariables(expression.collectVariables())} />
	</>
}

// Solution.
function Solution({ parameters: { expression } }: Content['Solution']) {
	return <p><Translation>There isn't much to show for a solution. You simply have to type <M>{expression}</M> into the input field, without any changes. (A multiplication sign does not matter; that one is generally implicit anyway.) You can use either a computer keyboard or the Step-Wise-internal keyboard for smartphones, or a combination of both.</Translation></p>
}

// Build.
export const exerciseComponent = createMathematicsMonoExerciseComponent(enterExpression, { Problem, Solution })
