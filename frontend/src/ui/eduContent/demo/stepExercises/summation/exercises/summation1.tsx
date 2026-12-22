import { Translation } from '@step-wise/i18n'
import { M } from '@step-wise/math-display'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type MonoExerciseComponentData, createMonoExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

// Definition.
const summation1 = exercises.demo.stepExercises.summation.exercises.summation1
type Content = MonoExerciseComponentData<typeof summation1>

// Problem.
function Problem({ parameters: { a, b } }: Content['Problem']) {
	return <>
		<Par><Translation id="text">Calculate the addition <M>{a} + {b}</M>.</Translation></Par>
		<IntegerInput fieldId="ans" label={<Translation id="label">Answer</Translation>} prefix={<M>{a} + {b} =</M>} positive />
	</>
}

// Solution.
function Solution({ parameters: { a, b } }: Content['Solution']) {
	return <Par><Translation>The solution is <M>{a} + {b} = {a + b}</M>.</Translation></Par>
}

// Build.
export const exerciseComponent = createMonoExerciseComponent(summation1, { Problem, Solution })
