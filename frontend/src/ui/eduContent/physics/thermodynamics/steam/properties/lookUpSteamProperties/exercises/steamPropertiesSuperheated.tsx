import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const steamPropertiesSuperheated = exercises.physics.thermodynamics.steam.properties.lookUpSteamProperties.exercises.steamPropertiesSuperheated
type Content = MonoExerciseComponentData<typeof steamPropertiesSuperheated>

// Problem.
function Problem({ parameters: { p, T } }: Content['Problem']) {
	return <>
		<Par>We bekijken oververhitte stoom bij <M>{p}</M> en <M>{T}.</M> Wat zijn de specifieke enthalpie en specifieke entropie?</Par>
		<InputGroup>
			<QuantityInput fieldId="h" prefix={<M>h =</M>} label="Specifieke enthalpie" />
			<QuantityInput fieldId="s" prefix={<M>s =</M>} label="Specifieke entropie" />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { p, T }, solution }: Content['Solution']) {
	if (!solution) return null
	const { h, s } = solution
	return <Par>In de tabellen voor oververhitte stoom kunnen we opzoeken dat bij een druk van <M>{p}</M> en een temperatuur van <M>{T}</M> we een specifieke enthalpie hebben van <M>h = {h}</M> en een specifieke entropie van <M>s = {s}.</M></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(steamPropertiesSuperheated, { Problem, Solution })
