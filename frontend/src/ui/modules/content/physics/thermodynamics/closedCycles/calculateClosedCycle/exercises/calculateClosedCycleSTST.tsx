import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateClosedCycle.exercises.calculateClosedCycleSTST
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Volume', 'Temperatuur']
const rowHeads = ['Punt 1', 'Punt 2', 'Punt 3', 'Punt 4'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="V1" label={<M>V_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="V2" label={<M>V_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
], [
	<QuantityInput fieldId="p3" label={<M>p_3</M>} fullWidth />,
	<QuantityInput fieldId="V3" label={<M>V_3</M>} fullWidth />,
	<QuantityInput fieldId="T3" label={<M>T_3</M>} fullWidth />,
], [
	<QuantityInput fieldId="p4" label={<M>p_4</M>} fullWidth />,
	<QuantityInput fieldId="V4" label={<M>V_4</M>} fullWidth />,
	<QuantityInput fieldId="T4" label={<M>T_4</M>} fullWidth />,
]] as const
function Problem({ solution: { medium, mo, p1o, V1o, p2o, p4o } }: Content['Problem']) {
	return <>
		<Par>We voeren een Carnot-proces uit met <M>{mo}</M> {Dutch[medium]}. Bij aanvang (punt 1) heeft dit gas een druk van <M>{p1o}</M> en een volume van <M>{V1o}.</M> Het wordt eerst isentroop gecomprimeerd tot <M>{p2o},</M> vervolgens isotherm gecomprimeerd, daarna isentroop geëxpandeerd naar <M>{p4o}</M> en uiteindelijk weer isotherm geëxpandeerd tot het beginpunt. Bereken de gaseigenschappen voor elk punt in dit kringproces.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Omdat er waarden in punten 1 en 2 gegeven zijn, is het het handigst om eerst proces 1-2 te bekijken. Reken dit isentrope proces door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0], rowHeads[1]]} fields={[fields[0], fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { medium, m, Rs, k, p1, V1, T1, p2, V2, T2 } }: Content['Solution']) {
		return <>
			<Par>
				In punt 1 hebben we twee van de drie eigenschappen: <M>p_1 = {p1}</M> en <M>V_1 = {V1}.</M> Via de gaswet vinden we <M>T_1</M> als
				<BM>T_1 = \frac(p_1V_1)(mR_s) = \frac({p1.value} \cdot {V1.value})({m.value} \cdot {Rs.value}) = {T1}.</BM>
				Zo is punt 1 volledig bekend.
			</Par>
			<Par>
				In punt 2 was al gegeven dat <M>p_2 = {p2}.</M> Omdat proces 1-2 isentroop is geldt hierbij <M>n = k</M> en voor {Dutch[medium]} geldt <M>k = {k}.</M> Via Poisson's wet <M>p_1V_1^n = p_2V_2^n</M> vinden we zo
				<BMList>
					<BMPart>V_2^n = \frac(p_1)(p_2) V_1^n,</BMPart>
					<BMPart>V_2 = \left(\frac(p_1)(p_2) V_1^n\right)^(\frac(1)(n)) = \left(\frac(p_1)(p_2)\right)^(\frac(1)(n)) V_1 = \left(\frac{p1.value}{p2.value}\right)^(\frac{1}{k}) \cdot {V1.value} = {V2}.</BMPart>
				</BMList>
				De temperatuur <M>T_2</M> volgt via de gaswet als
				<BM>T_2 = \frac(p_2V_2)(mR_s) = \frac({p2.value} \cdot {V2.value})({m.value} \cdot {Rs.value}) = {T2}.</BM>
				Hiermee is ook punt 2 doorgerekend.
			</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>In punt 4 is de druk gegeven. Gebruik dit om het isotherme proces 4-1 door te rekenen.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[3]]} fields={[fields[3]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, p4, V4, T4 } }: Content['Solution']) {
		return <Par>Gegeven is dat <M>p_4 = {p4}.</M> Omdat proces 4-1 isotherm is geldt verder <M>T_4 = T_1 = {T4}.</M> Via de gaswet volgt <BM>V_4 = \frac(mR_sT_4)(p_4) = \frac({m.value} \cdot {Rs.value} \cdot {T4.value})({p4.value}) = {V4}.</BM> Daarmee is punt 4 bekend.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Gebruik het feit dat proces 2-3 isotherm is en proces 3-4 isentroop om punt 3 door te rekenen.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[2]]} fields={[fields[2]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, k, p3, V3, T3, V4, T4 } }: Content['Solution']) {
		return <Par>
			Omdat proces 2-3 isotherm is geldt <M>T_3 = T_2 = {T3}.</M> Proces 3-4 is isentroop, wat betekent dat we Poisson's wet moeten gebruiken. Dit gaat het makkelijkst via <M>T_3V_3^(n-1) = T_4V_4^(n-1).</M> Dit oplossen voor <M>V_3</M> geeft
			<BMList>
				<BMPart>V_3^(n-1) = \frac(T_4)(T_3) V_4^(n-1),</BMPart>
				<BMPart>V_3 = \left(\frac(T_4)(T_3) V_4^(n-1)\right)^(\frac(1)(n-1)) = \left(\frac(T_4)(T_3)\right)^(\frac(1)(n-1)) V_4 = \left(\frac{T4.value}{T3.value}\right)^(\frac(1)({k}-1)) \cdot {V4.value} = {V3}.</BMPart>
			</BMList>
			Ten slotte volgt via de gaswet <M>p_3</M> als
			<BM>p_3 = \frac(mR_sT_3)(V_3) = \frac({m.value} \cdot {Rs.value} \cdot {T3.value})({V3.value}) = {p3}.</BM>
			En zo is het probleem volledig opgelost.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
