import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkEfficiency } from './feedback'

// Definition.
const calculateWithEfficiencyGenerator = exercises.physics.fundamentals.efficiency.calculateWithEfficiency.exercises.calculateWithEfficiencyGenerator
type Content = MonoExerciseComponentData<typeof calculateWithEfficiencyGenerator>

// Problem.
function Problem({ parameters: { P, Pin } }: Content['Problem']) {
	return <>
		<Par>Een generator levert een elektrisch vermogen van <M>{P}.</M> De warmte geleverd door de verbrande brandstof is <M>{Pin}.</M> Wat is het rendement van de generator?</Par>
		<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { P, Pin }, solution }: Content['Solution']) {
	if (!solution) return null
	const { eta } = solution
	return <Par>We berekenen het rendement via <M>\frac(\rm nuttig)(\rm invoer).</M> Het nuttige vermogen hier is het elektrische vermogen <M>P_(\rm elek)={P}.</M> De energie (invoer) komt uit het verbranden van de brandstof <M>P_(\rm in)={Pin}.</M> Zo vinden we het rendement <BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(P_(\rm elek))(P_(\rm in)) = \frac{P}{Pin} = {eta}.</BM> Dit kunnen we eventueel nog schrijven als <M>{eta.setUnit('%')}</M> maar dat is niet per se nodig.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithEfficiencyGenerator, { Problem, Solution, feedback: { fields: { eta: [checkEfficiency] } } })
