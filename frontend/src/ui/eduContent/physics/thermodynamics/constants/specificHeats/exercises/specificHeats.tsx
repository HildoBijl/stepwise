import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'
import { Dutch } from 'ui/lang/gases'

// Definition.
const specificHeats = exercises.physics.thermodynamics.constants.specificHeats.exercises.specificHeats
type Content = MonoExerciseComponentData<typeof specificHeats>

// Problem.
function Problem({ parameters: { medium } }: Content['Problem']) {
	return <>
		<Par>Zoek de soortelijke warmten <M>c_v</M> en <M>c_p</M> op van <strong>{Dutch[medium]}</strong>.</Par>
		<InputGroup>
			<QuantityInput fieldId="cv" prefix={<M>c_v =</M>} label={<span><M>c_v</M>-waarde</span>} />
			<QuantityInput fieldId="cp" prefix={<M>c_p =</M>} label={<span><M>c_p</M>-waarde</span>} />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { medium }, solution }: Content['Solution']) {
	if (!solution) return null
	const { cv, cp } = solution
	return <>
		<Par>Voor {Dutch[medium]} geldt <M>c_v = {cv}</M> en <M>c_p = {cp}.</M> Merk op dat de exacte waarden iets kunnen verschillen, omdat ze toch een klein beetje variëren met bijvoorbeeld temperatuur.</Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(specificHeats, { Problem, Solution })
