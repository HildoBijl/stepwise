import { barToPascalFactor as pConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithPressure = exercises.physics.fundamentals.units.calculateWithPressure.exercises.calculateWithPressure
type Content = MonoExerciseComponentData<typeof calculateWithPressure>

// Problem.
function Problem({ parameters: { p, type } }: Content['Problem']) {
	const description = [
		<Par>Schrijf de druk <M>p = {p}</M> in bar.</Par>, // p in Pa.
		<Par>Schrijf de druk <M>p = {p}</M> in standaard eenheden.</Par>, // p in Pa. Strikvraag.
		<Par>Schrijf de druk <M>p = {p}</M> in Pascal.</Par>, // p in bar.
		<Par>Schrijf de druk <M>p = {p}</M> in standaard eenheden.</Par>, // p in bar.
	][type]
	return <>
		{description}
		<QuantityInput fieldId="ans" prefix={<M>p =</M>} label="Druk" />
	</>
}

// Solution.
function Solution({ parameters: { p, type }, solution }: Content['Solution']) {
	if (!solution) return null
	const { ans } = solution
	switch (type) {
		case 0: return <Par>Een bar is <M>{pConversion.value}</M> Pascal. Om van Pascal naar bar te gaan delen we dus door <M>{pConversion}.</M> Hiermee krijgen we <BM>p = \frac{p}{pConversion} = {ans}.</BM></Par>
		case 1: return <Par>Dit is een strikvraag. De druk staat al in standaard eenheden (Pascal). Het antwoord is dus gewoon <M>p = {ans}.</M></Par>
		case 2: return <Par>Een bar is <M>{pConversion.value}</M> Pascal. Om van bar naar Pascal te gaan vermenigvuldigen we dus met <M>{pConversion}.</M> Hiermee krijgen we <BM>p = {p} \cdot {pConversion} = {ans}.</BM></Par>
		case 3: return <Par>De standaard eenheid van druk is Pascal, en een bar is <M>{pConversion.value}</M> Pascal. Om van bar naar Pascal te gaan vermenigvuldigen we daarom met <M>{pConversion}.</M> Hiermee krijgen we <BM>p = {p} \cdot {pConversion} = {ans}.</BM></Par>
		default: throw new Error(`Invalid exercise type "${type}".`)
	}
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithPressure, { Problem, Solution })
