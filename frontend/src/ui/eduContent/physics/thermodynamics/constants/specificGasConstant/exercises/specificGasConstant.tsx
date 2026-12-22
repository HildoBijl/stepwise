import { M } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'
import { Dutch } from 'ui/lang/gases'

// Definition.
const specificGasConstant = exercises.physics.thermodynamics.constants.specificGasConstant.exercises.specificGasConstant
type Content = MonoExerciseComponentData<typeof specificGasConstant>

// Problem.
function Problem({ parameters: { medium } }: Content['Problem']) {
	return <>
		<Par>Zoek de specifieke gasconstante van <strong>{Dutch[medium]}</strong> op.</Par>
		<QuantityInput fieldId="Rs" prefix={<M>R_s =</M>} label="Specifieke gasconstante" />
	</>
}

// Solution.
function Solution({ parameters: { medium }, solution }: Content['Solution']) {
	if (!solution) return null
	const { Rs } = solution
	return <Par>De specifieke gasconstante van {Dutch[medium]} is <M>{Rs}.</M></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(specificGasConstant, { Problem, Solution })
