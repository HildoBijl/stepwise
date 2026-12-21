import { exercises } from '@step-wise/exercises'
import { Translation } from '@step-wise/i18n'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'

import { Par } from 'ui/components'
import { createMathematicsMonoExerciseComponent } from 'ui/eduTools/exercises/createMathematicsMonoExerciseComponent'

// Definition.
const enterEquation = exercises.mathematics.inputs.enterEquation.exercises.enterEquation
type Content = MonoExerciseComponentData<typeof enterEquation>

// Problem.
function Problem({ parameters: { equation } }: Content['Problem']) {
	return <>
		<Par><Translation id="text">Consider the equation <BM>{equation}.</BM> Make some basic modification to it, so that it's different yet still mathematically equivalent.</Translation></Par>
		<EquationInput fieldId="ans" label={<Translation id="label">Enter the equation here</Translation>} validateDomainValue={validateWithVariables(equation.collectVariables())} />
	</>
}

// Solution.
function Solution({ parameters: { equation }, solution }: Content['Solution']) {
	if (!solution) return null
	return <Par><Translation>There are many ways in which the equation <M>{equation}</M> can be adjusted. For instance, we can switch the left and the right side, resulting in <BM>{solution.ans}.</BM> Of course there are infinitely many other valid solutions too.</Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsMonoExerciseComponent(enterEquation, { Problem, Solution })
