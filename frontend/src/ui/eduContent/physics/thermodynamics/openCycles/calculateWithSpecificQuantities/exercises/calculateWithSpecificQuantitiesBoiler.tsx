import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithSpecificQuantitiesBoiler = exercises.physics.thermodynamics.openCycles.calculateWithSpecificQuantities.exercises.calculateWithSpecificQuantitiesBoiler
type Content = MonoExerciseComponentData<typeof calculateWithSpecificQuantitiesBoiler>

// Problem.
function Problem({ parameters: { Q, m } }: Content['Problem']) {
	return <>
		<Par>We meten een dag lang een CV-ketel in een huis door. Gedurende deze dag is er <M>{m}</M> aan water doorgestroomd. Dit water heeft in totaal <M>{Q}</M> aan warmte toegevoerd gekregen. Ga ervan uit dat deze warmte gelijkmatig aan het water is toegevoerd: elke liter water is evenveel verwarmd. Wat is de specifieke toegevoerde warmte?</Par>
		<QuantityInput fieldId="q" prefix={<M>q =</M>} label="Specifieke warmte" />
	</>
}

// Solution.
function Solution({ parameters: { m }, solution }: Content['Solution']) {
	if (!solution) return null
	const { Qs, q } = solution
	const qUnit = q.setUnit('kJ/kg')
	return <Par>De specifieke warmte is simpelweg de warmte per kilogram medium. Hij is dus te vinden via <BM>q = \frac(Q)(m) = \frac{Qs.value}{m.value} = {q}.</BM> Het is bij specifieke warmte de gewoonte om deze te schrijven als <M>{qUnit}</M>, omdat hij vaak een grootte van enkele honderden <M>{qUnit.unit}</M> heeft.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithSpecificQuantitiesBoiler, { Problem, Solution })
