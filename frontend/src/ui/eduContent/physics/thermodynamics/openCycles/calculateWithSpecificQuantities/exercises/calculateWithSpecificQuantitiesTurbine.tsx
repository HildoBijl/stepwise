import { Quantity } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithSpecificQuantitiesTurbine = exercises.physics.thermodynamics.openCycles.calculateWithSpecificQuantities.exercises.calculateWithSpecificQuantitiesTurbine
type Content = MonoExerciseComponentData<typeof calculateWithSpecificQuantitiesTurbine>

// Problem.
function Problem({ parameters: { wt, m } }: Content['Problem']) {
	return <>
		<Par>We laten enkele minuten lang een stoomturbine draaien. In deze tijd stroomt <M>{m}</M> stoom door de turbine. De stoomturbine gebruikt deze stoom om arbeid op te wekken. De specifieke technische arbeid is hierbij <M>{wt}.</M> Wat is de totaal opgewekte technische arbeid?</Par>
		<QuantityInput fieldId="Wt" prefix={<M>W_t =</M>} label="Technische arbeid" />
	</>
}

// Solution.
function Solution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { wts, ms, Wt } = solution
	const wtUnit = wts.multiply(new Quantity('1.000000 kg')).setUnit('kJ')
	return <Par>De specifieke technische arbeid <M>w_t = {wts.setUnit('kJ/kg')}</M> betekent dat elke kilogram stoom zorgt voor <M>{wtUnit}</M> aan arbeid. We hebben in totaal <M>{ms}</M> aan stoom. Dit zorgt voor een totale technische arbeid van <BM>W_t = mw_t = {ms.value} \cdot {wts.value} = {Wt} = {Wt.setUnit('GJ')}.</BM> Dit is een grote hoeveelheid arbeid, maar dat is te verwachten van een stoomturbine die meerdere minuten draait.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithSpecificQuantitiesTurbine, { Problem, Solution })
