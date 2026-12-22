import { celsiusToKelvinOffset as TConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithTemperature = exercises.physics.fundamentals.units.calculateWithTemperature.exercises.calculateWithTemperature
type Content = MonoExerciseComponentData<typeof calculateWithTemperature>

// Problem.
function Problem({ parameters: { T, type } }: Content['Problem']) {
	const description = [
		<Par>Schrijf de temperatuur <M>T = {T}</M> in graden Celsius. Houd rekening met het aantal significante getallen.</Par>,
		<Par>Schrijf de temperatuur <M>T = {T}</M> in standaard eenheden. Houd rekening met het aantal significante getallen.</Par>,
		<Par>Schrijf de temperatuur <M>T = {T}</M> in Kelvin. Houd rekening met het aantal significante getallen.</Par>,
		<Par>Schrijf de temperatuur <M>T = {T}</M> in standaard eenheden. Houd rekening met het aantal significante getallen.</Par>,
	][type]
	return <>
		{description}
		<QuantityInput fieldId="ans" prefix={<M>T =</M>} label="Temperatuur" />
	</>
}

// Solution.
function Solution({ parameters: { T, type }, solution }: Content['Solution']) {
	if (!solution) return null
	const { ans } = solution
	const explanation = [
		<Par>Om van Kelvin naar graden Celsius te gaan halen we <M>{TConversion.value}</M> ervan af. Hiermee krijgen we, rekening houdend met significante getallen, <BM>T = {T.value} - {TConversion.value} = {ans}.</BM></Par>,
		<Par>Dit is een strikvraag. De temperatuur staat al in standaard eenheden (Kelvin). Het antwoord is dus gewoon <M>T = {ans}.</M></Par>,
		<Par>Om van graden Celsius naar Kelvin te gaan tellen we er <M>{TConversion.value}</M> bij op. Hiermee krijgen we, rekening houdend met significante getallen, <BM>T = {T.value} + {TConversion.value} = {ans}.</BM></Par>,
		<Par>De standaard eenheid van temperatuur is Kelvin. Om van Kelvin naar graden Celsius te gaan tellen we er <M>{TConversion.value}</M> bij op. Hiermee krijgen we, rekening houdend met significante getallen, <BM>T = {T.value} + {TConversion.value} = {ans}.</BM></Par>,
	][type]
	return <Par>{explanation}</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithTemperature, { Problem, Solution })
