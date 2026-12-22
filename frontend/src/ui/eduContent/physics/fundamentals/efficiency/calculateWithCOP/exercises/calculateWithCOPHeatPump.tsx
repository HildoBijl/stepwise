import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkCOP } from './feedback'

// Definition.
const calculateWithCOPHeatPump = exercises.physics.fundamentals.efficiency.calculateWithCOP.exercises.calculateWithCOPHeatPump
type Content = MonoExerciseComponentData<typeof calculateWithCOPHeatPump>

// Problem.
function Problem({ parameters: { Pe, Pin } }: Content['Problem']) {
	return <>
		<Par>We gebruiken een warmtepomp om een gebouw te verwarmen. De warmtepomp gebruikt <M>{Pe}</M> aan elektriciteit en onttrekt hiermee <M>{Pin}</M> warmte aan de buitenlucht. Bereken de warmtefactor (COP) van de warmtepomp.</Par>
		<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { Pe, Pin }, solution }: Content['Solution']) {
	if (!solution) return null
	const { Pout, COP } = solution
	return <>
		<Par>We berekenen de warmtefactor via <M>\frac(\rm nuttig)(\rm invoer).</M> Het is hierbij belangrijk om te kijken welke energiestroom daadwerkelijk nuttig is. Dit is <em>niet</em> de warmte die uit de buitenlucht onttrokken wordt. Immers, het doel is om het gebouw te verwarmen, en niet om de buitenlucht af te koelen.</Par>
		<Par>We moeten dus eerst berekenen hoeveel energie er in het gebouw terecht komt. Vanwege behoud van energie geldt <BM>P_(binnen) = P_(elek) + P_(buiten) = {Pe} + {Pin} = {Pout}.</BM> Dit is het verwarmingsvermogen. Hiermee kunnen we de warmtefactor vinden via <BM>\varepsilon_w = \frac(\rm nuttig)(\rm invoer) = \frac(P_(binnen))(P_(elek)) = \frac{Pout}{Pe} = {COP}.</BM> Dit betekent dat er <M>{COP}</M> keer meer warmte aan het gebouw afgestaan wordt als dat we aan (elektrische) energie gebruiken.</Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithCOPHeatPump, { Problem, Solution, feedback: { fields: { COP: [checkCOP] } } })
