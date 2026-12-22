import { M } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'
import { Dutch } from 'ui/lang/gases'

// Definition.
const specificHeatRatio = exercises.physics.thermodynamics.constants.specificHeatRatio.exercises.specificHeatRatio
type Content = MonoExerciseComponentData<typeof specificHeatRatio>

// Problem.
function Problem({ parameters: { medium } }: Content['Problem']) {
	return <>
		<Par>Zoek de <M>k</M>-waarde (de verhouding van soortelijke warmten) van <strong>{Dutch[medium]}</strong> op.</Par>
		<QuantityInput fieldId="k" prefix={<M>k =</M>} label={<span><M>k</M>-waarde</span>} requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { medium }, solution }: Content['Solution']) {
	if (!solution) return null
	const { k } = solution
	return <>
		<Par>De <M>k</M>-waarde (de verhouding van soortelijke warmten) van {Dutch[medium]} is <M>{k}.</M></Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(specificHeatRatio, { Problem, Solution })
