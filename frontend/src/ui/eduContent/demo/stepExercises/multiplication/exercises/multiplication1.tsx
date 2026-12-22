import { Translation } from '@step-wise/i18n'
import { M } from '@step-wise/math-display'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type MonoExerciseComponentData, createMonoExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

// Definition.
const multiplication1 = exercises.demo.stepExercises.multiplication.exercises.multiplication1
type Content = MonoExerciseComponentData<typeof multiplication1>

// Problem.
function Problem({ parameters: { a, b } }: Content['Problem']) {
	return <>
		<Par><Translation id="text">Calculate the multiplication <M>{a} \cdot {b}</M>.</Translation></Par>
		<IntegerInput fieldId="ans" label={<Translation id="label">Answer</Translation>} prefix={<M>{a} \cdot {b} =</M>} positive />
	</>
}

// Solution.
function Solution({ parameters: { a, b } }: Content['Solution']) {
	return <Par><Translation>The solution is <M>{a} \cdot {b} = {a * b}</M>.</Translation></Par>
}

// Build.
export const exerciseComponent = createMonoExerciseComponent(multiplication1, { Problem, Solution })
