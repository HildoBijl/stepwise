import { exercises } from '@step-wise/exercises'
import { Unit } from '@step-wise/physics-core'
import { M } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { UnitInput } from '@step-wise/physics-inputs'

import { Par, List } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const enterUnit = exercises.physics.inputs.enterUnit.exercises.enterUnit
type Content = MonoExerciseComponentData<typeof enterUnit>

// Problem.
function Problem({ parameters: { unit } }: Content['Problem']) {
	return <>
		<p><Translation id="text">Enter the unit <M>{unit}</M> exactly as shown.</Translation></p>
		<UnitInput fieldId="ans" prefix={<M>{unit} =</M>} label={<Translation id="label">Enter the unit here</Translation>} />
	</>
}

// Solution.
function Solution({ parameters: { unit } }: Content['Solution']) {
	if (unit.equals(new Unit('degC'))) return <Par><Translation id={unit.str}>To enter <M>{unit}</M>, type "degC" in any capitalization.</Translation></Par>
	if (unit.equals(new Unit('Ohm'))) return <Par><Translation id={unit.str}>To enter <M>Ω</M>, type "Ohm" or "Omega" in any capitalization.</Translation></Par>
	if (unit.equals(new Unit('mum'))) return <Par><Translation id={unit.str}>For the symbol <M>μ</M> you type "mu". So for the unit <M>{unit}</M> you basically enter "mum".</Translation></Par>
	return <Par><Translation id="other">You click on the input field and enter <M>{unit}</M>.<List>
		<List.Item><>For multiplications use the star "*" or the period ".". The space bar also works as short-cut.</></List.Item>
		<List.Item><>For divisions use the slash "/" or the downward arrow.</></List.Item>
		<List.Item><>For powers you can use the power hat "^" but this isn't even needed: directly entering numbers also works.</></List.Item>
	</List></Translation></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(enterUnit, { Problem, Solution })
