import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkEfficiency } from './feedback'

// Definition.
const calculateWithEfficiencyBattery = exercises.physics.fundamentals.efficiency.calculateWithEfficiency.exercises.calculateWithEfficiencyBattery
type Content = MonoExerciseComponentData<typeof calculateWithEfficiencyBattery>

// Problem.
function Problem({ parameters: { E, Ein } }: Content['Problem']) {
	return <>
		<Par>Een elektrische auto heeft een batterij die <M>{E}</M> op kan slaan. We laden deze batterij volledig op, van "helemaal leeg" naar "helemaal vol". Na afloop blijkt dat we <M>{Ein}</M> aan elektriciteit verbruikt hebben. Bereken het rendement van het oplaadproces.</Par>
		<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { E, Ein }, solution }: Content['Solution']) {
	if (!solution) return null
	const { eta } = solution
	return <Par>We berekenen het rendement via <M>\frac(\rm nuttig)(\rm invoer).</M> De nuttige energie is de energie die daadwerkelijk in de batterij is aangekomen. Dit is <M>E_(\rm batterij)={E}.</M> De invoer is de daadwerkelijk gebruikte energie <M>E_(\rm in)={Ein}.</M> Zo vinden we het rendement <BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(E_(\rm batterij))(E_(\rm in)) = \frac{E}{Ein} = {eta}.</BM> In het ideale geval komt alle gebruikte energie aan bij de batterij, maar in de praktijk vinden altijd verliezen plaats. Gelukkig zijn grote batterijen relatief efficiënt: met <M>{eta.setUnit('%')}</M> weet de batterij de meeste elektriciteit op te slaan.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithEfficiencyBattery, { Problem, Solution, feedback: { fields: { eta: [checkEfficiency] } } })
