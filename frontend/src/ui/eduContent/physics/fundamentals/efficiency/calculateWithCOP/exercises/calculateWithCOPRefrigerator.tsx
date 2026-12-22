import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkCOP } from './feedback'

// Definition.
const calculateWithCOPRefrigerator = exercises.physics.fundamentals.efficiency.calculateWithCOP.exercises.calculateWithCOPRefrigerator
type Content = MonoExerciseComponentData<typeof calculateWithCOPRefrigerator>

// Problem.
function Problem({ parameters: { Ee, Eout } }: Content['Problem']) {
	return <>
		<Par>Gedurende een volle dag wordt het energieverbruik van een koelkast gemeten. In deze dag heeft de koelkast <M>{Ee}</M> aan elektriciteit verbruikt. Ook is er <M>{Eout}</M> warmte aan de keuken afgestaan. Bereken de koudefactor van de koelkast.</Par>
		<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { Ee, Eout }, solution }: Content['Solution']) {
	if (!solution) return null
	const { Ef, epsilon } = solution
	return <>
		<Par>We berekenen de koudefactor via <M>\frac(\rm nuttig)(\rm invoer).</M> Het is hierbij belangrijk om te kijken welke energiestroom daadwerkelijk nuttig is. Dit is <em>niet</em> de warmte die aan de keuken toegevoerd wordt. Immers, het doel is om de koelkast koud te krijgen, en niet om de keuken warm te krijgen.</Par>
		<Par>We moeten dus eerst berekenen hoeveel energie uit de koelkast is gehaald. Vanwege behoud van energie geldt <BM>E_(elek) + E_(koel) = E_(keuken).</BM> De koelenergie <M>E_(koel)</M> is hiermee gelijk aan <BM>E_(koel) = E_(keuken) - E_(elek) = {Eout} - {Ee} = {Ef}.</BM> Hiermee kunnen we de koudefactor vinden via <BM>\varepsilon = \frac(\rm nuttig)(\rm invoer) = \frac(E_(koel))(E_(elek)) = \frac{Ef}{Ee} = {epsilon}.</BM> Dit betekent dat er <M>{epsilon}</M> keer meer warmte aan de koelkast wordt onttrokken als dat we aan (elektrische) energie gebruiken.</Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithCOPRefrigerator, { Problem, Solution, feedback: { fields: { epsilon: [checkCOP] } } })
