import { Quantity, findPrefix } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const calculateWithMass = exercises.physics.fundamentals.units.calculateWithMass.exercises.calculateWithMass
type Content = MonoExerciseComponentData<typeof calculateWithMass>

// Problem.
function Problem({ parameters: { m, type, prefix } }: Content['Problem']) {
	const description = [
		<Par>Schrijf de massa <M>m = {m}</M> in kilogram.</Par>,
		<Par>Schrijf de massa <M>m = {m}</M> in standaard eenheden.</Par>,
		<Par>Schrijf de massa <M>m = {m}</M> in {getPrefixData(prefix).name}gram.</Par>,
	][type]
	return <>
		{description}
		<QuantityInput fieldId="ans" prefix={<M>m =</M>} label="Massa" />
	</>
}

// Solution.
function Solution({ parameters: { m, type, prefix }, solution }: Content['Solution']) {
	if (!solution) return null
	const { ans } = solution
	const fromPrefix = (type === 2 ? 'k' : prefix)
	const toPrefix = (type === 2 ? prefix : 'k')
	const { name: fromName, exponent: fromPower } = getPrefixData(fromPrefix)
	const { name: toName, exponent: toPower } = getPrefixData(toPrefix)
	const conversion = (fromPower > toPower ? new Quantity(`10^${fromPower - toPower} ${toPrefix}g/${fromPrefix}g`) : new Quantity(`10^${toPower - fromPower} ${fromPrefix}g/${toPrefix}g`))
	const intro = `${type === 1 ? 'De standaard eenheid van massa is de kilogram. Oftewel, we willen' : 'We willen'} van ${fromName}gram naar ${toName}gram gaan.`
	if (fromPower > toPower) return <Par>{intro} Een {fromName}gram is <M>{conversion.value}</M> {toName}gram. We gebruiken dus een conversiefactor van <M>{conversion}.</M> Hiermee vinden we een massa van <BM>m = {m} \cdot {conversion} = {ans}.</BM></Par>
	return <Par>{intro} Een {toName}gram is <M>{conversion.value}</M> {fromName}gram. We gebruiken dus een conversiefactor van <M>{conversion}.</M> Hiermee vinden we een massa van <BM>m = \frac{m}{conversion} = {ans}.</BM></Par>
}

function getPrefixData(symbol: string) {
	if (symbol === '') return { name: '', exponent: 0 }
	const prefix = findPrefix(symbol)
	if (!prefix) throw new Error(`Unknown prefix "${symbol}".`)
	return prefix
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(calculateWithMass, { Problem, Solution })
