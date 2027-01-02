import { exercises } from '@step-wise/exercises'
import { Translation } from '@step-wise/i18n'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'

import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const enterFloat = exercises.physics.inputs.enterFloat.exercises.enterFloat
type Content = MonoExerciseComponentData<typeof enterFloat>

// Problem.
function Problem({ parameters: { x } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Enter the number <M>{x}</M>.</Translation></p>
		<PrecisionNumberInput fieldId="ans" label={<Translation id="label">Enter <M>{x}</M> here</Translation>} prefix={<M>{x}=</M>} />
	</>
}

// Solution.
function Solution({ parameters: { x } }: Content['Solution']) {
	return <p>
		<Translation>You can click on the input field and type in the number <M>{x}</M>. For the decimal exponent you use the multiplication star "*". You then don't need to write the "10": the input field will understand automatically. Alternatively, the short-cut "e" (from the scientific notation) is also possible.</Translation>
	</p>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(enterFloat, { Problem, Solution })
