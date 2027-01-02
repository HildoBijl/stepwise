import { M } from '@step-wise/math-display'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type MonoExerciseComponentData, createMonoExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

// Definition.
const testExercise = exercises.demo.test.exercises.testExercise
type Content = MonoExerciseComponentData<typeof testExercise>

// Problem.
function Problem({ parameters: { x } }: Content['Problem']) {
	return <>
		<Par>Voer het getal <M>{x}</M> in.</Par>
		<IntegerInput fieldId="ans" prefix={<M>{x}=</M>} label={<span>Vul hier <M>{x}</M> in</span>} />
	</>
}

// Solution.
function Solution({ parameters: { x } }: Content['Solution']) {
	return <Par>Je klikt op het invoervak en typt <M>{x}</M> in. {x < 0 ? `Het minteken kun je eventueel ook intypen na het getal. Het invoerveld snapt vanzelf dat dit minteken ervoor moet staan.` : ''}</Par>
}

// Build.
export const exerciseComponent = createMonoExerciseComponent(testExercise, { Problem, Solution })
