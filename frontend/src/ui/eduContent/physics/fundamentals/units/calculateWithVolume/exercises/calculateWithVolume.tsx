import { Quantity } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithVolume = exercises.physics.fundamentals.units.calculateWithVolume.exercises.calculateWithVolume
type Content = MonoExerciseComponentData<typeof calculateWithVolume>

// Problem.
function Problem({ parameters: { V, type } }: Content['Problem']) {
	const description = [
		<Par>Schrijf het volume <M>V = {V}</M> in liters.</Par>,
		<Par>Schrijf het volume <M>V = {V}</M> in standaard eenheden.</Par>,
		<Par>Schrijf het volume <M>V = {V}</M> in kubieke meters.</Par>,
		<Par>Schrijf het volume <M>V = {V}</M> in standaard eenheden.</Par>,
	][type]
	return <>
		{description}
		<QuantityInput fieldId="ans" prefix={<M>V =</M>} label="Volume" />
	</>
}

// Solution.
function Solution({ parameters: { V, type }, solution }: Content['Solution']) {
	if (!solution) return null
	const { ans } = solution
	const prefix = V.unit.numerator[0]?.prefix
	let conversion
	switch (type) {
		case 0:
			if (!prefix) { // From cubic meters to liters.
				conversion = new Quantity('10^3 dm^3/m^3')
				return <Par>Een liter is per definitie een kubieke decimeter. We moeten dus van kubieke meter naar kubieke decimeter. Een meter is <M>10</M> decimeter, waardoor een kubieke meter gelijk is aan <M>10^3</M> kubieke decimeter. De conversiefactor is daarom <M>{conversion}.</M> Hiermee vinden we <BM>V = {V} \cdot {conversion} = {ans.setUnit('dm^3')} = {ans}.</BM></Par>
			}
			switch (prefix.symbol) {
				case 'd':
					return <Par>Een liter is per definitie een kubieke decimeter. Het volgt dus direct dat <BM>V = {ans}.</BM></Par>
				case 'c':
					conversion = new Quantity('10^3 cm^3/dm^3')
					return <Par>Een liter is per definitie een kubieke decimeter. We moeten dus van kubieke centimeter naar kubieke decimeter. Een decimeter is <M>10</M> centimeter, waardoor een kubieke decimeter gelijk is aan <M>10^3</M> kubieke centimeter. De conversiefactor is daarom <M>{conversion}.</M> Hiermee vinden we <BM>V = \frac{V}{conversion} = {ans.setUnit('dm^3')} = {ans}.</BM></Par>
				default:
					throw new Error(`Invalid prefix symbol "${prefix.symbol}".`)
			}

		case 1:
			if (!prefix) return <Par>Dit is een strikvraag. Het volume staat al in standaard eenheden (kubieke meters). Het antwoord is dus gewoon <M>V = {ans}.</M></Par>
			const word = prefix.symbol === 'c' ? 'centimeter' : 'decimeter'
			conversion = new Quantity(`10^${-3 * prefix.exponent} ${prefix.symbol}m^3/m^3`)
			return <Par>De standaard eenheid van volume is kubieke meters. We weten dat een meter gelijk is aan <M>{prefix.exponent === -1 ? '10' : '10^2'}</M> {word}. Een kubieke meter is dus gelijk aan <M>{conversion.value}</M> kubieke {word}. Het volume is daarmee te vinden als <BM>V = \frac{V}{conversion} = {ans}.</BM></Par>

		case 2:
		case 3:
			conversion = new Quantity('10^3 dm^3/m^3')
			const V_in_dm = V.setUnit('dm^3')
			return <Par>{type === 2 ? 'We willen' : 'De standaard eenheid van volume is kubieke meters. We willen dus'} van liters naar kubieke meters gaan. Als eerste merken we op dat een liter een kubieke decimeter is. Oftewel, <BM>V = {V_in_dm}.</BM> Vervolgens gaan we van kubieke decimeters naar kubieke meters. Een meter is <M>10</M> decimeter, waardoor een kubieke meter gelijk is aan <M>10^3</M> kubieke decimeter. De conversiefactor is dus <M>{conversion}.</M> Hiermee vinden we <BM>V = \frac{V_in_dm}{conversion} = {ans}.</BM></Par>

		default:
			throw new Error(`Invalid exercise type "${type}".`)
	}
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithVolume, { Problem, Solution })
