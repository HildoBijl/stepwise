import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const steamPropertiesAtTemperature = exercises.physics.thermodynamics.steam.properties.lookUpSteamProperties.exercises.steamPropertiesAtTemperature
type Content = MonoExerciseComponentData<typeof steamPropertiesAtTemperature>

// Problem.
function Problem({ parameters: { T, type } }: Content['Problem']) {
	return <>
		<Par>We bekijken water met een temperatuur van <M>{T}.</M> {type === 1 ? `We hebben te maken met een verzadigde vloeistof: het water kookt maar is nog vloeibaar.` : `We hebben te maken met een verzadigde damp: al het water is net verdampt.`} Wat is de druk van het water? En wat zijn de specifieke enthalpie en specifieke entropie?</Par>
		<InputGroup>
			<QuantityInput fieldId="p" prefix={<M>p =</M>} label="Druk" />
			<QuantityInput fieldId="h" prefix={<M>h =</M>} label="Specifieke enthalpie" />
			<QuantityInput fieldId="s" prefix={<M>s =</M>} label="Specifieke entropie" />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { T, type }, solution }: Content['Solution']) {
	if (!solution) return null
	const { p, h, s } = solution
	return <Par>In de stoomtabellen kunnen we opzoeken dat bij een kooktemperatuur van <M>{T}</M> een druk hoort van <M>{p}.</M> Tevens hebben we te maken met {type === 1 ? `verzadigde vloeistof` : `verzadigde damp`} waarmee we kunnen vinden dat <M>h = {h}</M> en <M>s = {s}.</M></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(steamPropertiesAtTemperature, { Problem, Solution })
