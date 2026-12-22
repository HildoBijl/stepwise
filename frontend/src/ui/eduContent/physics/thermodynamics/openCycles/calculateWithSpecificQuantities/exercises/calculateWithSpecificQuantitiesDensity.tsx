import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithSpecificQuantitiesDensity = exercises.physics.thermodynamics.openCycles.calculateWithSpecificQuantities.exercises.calculateWithSpecificQuantitiesDensity
type Content = MonoExerciseComponentData<typeof calculateWithSpecificQuantitiesDensity>

// Problem.
function Problem({ parameters: { rho } }: Content['Problem']) {
	return <>
		<Par>Een vliegtuig meet dat de luchtdichtheid op enkele kilometers hoogte <M>{rho}</M> is. Wat is het specifieke volume van de lucht op die hoogte?</Par>
		<QuantityInput fieldId="v" prefix={<M>v =</M>} label="Specifiek volume" />
	</>
}

// Solution.
function Solution({ parameters: { rho }, solution }: Content['Solution']) {
	if (!solution) return null
	const { v } = solution
	return <Par>De dichtheid is het aantal kilogram lucht per kubieke meter. Het specifiek volume is het aantal kubieke meters lucht per kilogram. Dat is precies het omgekeerde! We vinden het specifiek volume dus via <BM>v = \frac(1)(\rho) = \frac(1){rho.value} = {v}.</BM></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithSpecificQuantitiesDensity, { Problem, Solution })
