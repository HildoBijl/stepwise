import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const steamPropertiesAtPressure = exercises.physics.thermodynamics.steam.properties.lookUpSteamProperties.exercises.steamPropertiesAtPressure
type Content = MonoExerciseComponentData<typeof steamPropertiesAtPressure>

// Problem.
function Problem({ parameters: { p, type } }: Content['Problem']) {
	return <>
		<Par>We bekijken water met een druk van <M>{p}.</M> {type === 1 ? `We hebben te maken met een verzadigde vloeistof: het water kookt maar is nog vloeibaar.` : `We hebben te maken met een verzadigde damp: al het water is net verdampt.`} Wat is de temperatuur van het water? En wat zijn de specifieke enthalpie en specifieke entropie?</Par>
		<InputGroup>
			<QuantityInput fieldId="T" prefix={<M>T =</M>} label="Temperatuur" />
			<QuantityInput fieldId="h" prefix={<M>h =</M>} label="Specifieke enthalpie" />
			<QuantityInput fieldId="s" prefix={<M>s =</M>} label="Specifieke entropie" />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { p, type }, solution }: Content['Solution']) {
	if (!solution) return null
	const { T, h, s } = solution
	return <Par>In de stoomtabellen kunnen we opzoeken dat bij een druk van <M>{p}</M> een kooktemperatuur hoort van <M>{T}.</M> Tevens hebben we te maken met {type === 1 ? `verzadigde vloeistof` : `verzadigde damp`} waarmee we kunnen vinden dat <M>h = {h}</M> en <M>s = {s}.</M></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(steamPropertiesAtPressure, { Problem, Solution })
