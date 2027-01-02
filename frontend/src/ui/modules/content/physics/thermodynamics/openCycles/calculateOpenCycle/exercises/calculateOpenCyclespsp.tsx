import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateOpenCycle.exercises.calculateOpenCyclespsp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Specifiek volume', 'Temperatuur']
const rowHeads = ['Punt 1', 'Punt 2', 'Punt 3', 'Punt 4'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="v1" label={<M>v_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="v2" label={<M>v_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
], [
	<QuantityInput fieldId="p3" label={<M>p_3</M>} fullWidth />,
	<QuantityInput fieldId="v3" label={<M>v_3</M>} fullWidth />,
	<QuantityInput fieldId="T3" label={<M>T_3</M>} fullWidth />,
], [
	<QuantityInput fieldId="p4" label={<M>p_4</M>} fullWidth />,
	<QuantityInput fieldId="v4" label={<M>v_4</M>} fullWidth />,
	<QuantityInput fieldId="T4" label={<M>T_4</M>} fullWidth />,
]] as const
function Problem({ solution: { p1o, T1o, p2o, T3o } }: Content['Problem']) {
	return <>
		<Par>We bekijken een gasturbine-installatie. Hierin doorloopt lucht continu een Braytoncyclus: isentrope compressie, isobare verwarming, isentrope expansie en isobare koeling. Het koelen gebeurt door de warme lucht uit te stoten en nieuwe lucht aan te zuigen, maar dat is hier niet relevant.</Par>
		<Par>Bij aanvang (punt 1) heeft de lucht een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> Na de compressie is de druk <M>{p2o}</M> en na de verwarming is de temperatuur <M>{T3o}.</M> Bereken de gaseigenschappen voor elk punt in dit kringproces.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Reken het isentrope proces 1-2 door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0], rowHeads[1]]} fields={[fields[0], fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, Rs, p1, v1, T1, p2, v2, T2 } }: Content['Solution']) {
		return <>
			<Par>We kunnen <M>T_2</M> vinden via Poisson's wet. Deze wet zegt dat
				<BM>\frac(T_1^n)(p_1^(n-1)) = \frac(T_2^n)(p_2^(n-1)).</BM>
				Hierbij geldt bij een isentroop proces met lucht dat <M>n = k = {k}.</M> Het bovenstaande oplossen voor <M>T_2</M> kan via
				<BMList>
					<BMPart>T_2^n = T_1^n \frac(p_2^(n-1))(p_1^(n-1)) = T_1^n \left(\frac(p_2)(p_1)\right)^(n-1),</BMPart>
					<BMPart>T_2 = \left(T_1^n \left(\frac(p_2)(p_1)\right)^(n-1)\right)^(1/n) = T_1 \left(\frac(p_2)(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \cdot \left(\frac{p2.value}{p1.value}\right)^(\frac({k}-1)({k})) = {T2}.</BMPart>
				</BMList>
				De specifieke volumen <M>v_1</M> en <M>v_2</M> volgen beiden via de gaswet als
				<BMList>
					<BMPart>v_1 = \frac(R_sT_1)(p_1) = \frac({Rs.value} \cdot {T1.value})({p1.value}) = {v1},</BMPart>
					<BMPart>v_2 = \frac(R_sT_2)(p_2) = \frac({Rs.value} \cdot {T2.value})({p2.value}) = {v2}.</BMPart>
				</BMList>
				Daarmee is de eerste stap helemaal doorgerekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Reken de isobare stap 2-3 door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[2]]} fields={[fields[2]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, p3, v3, T3 } }: Content['Solution']) {
		return <Par>We weten dat <M>p_3 = p_2 = {p3}</M> en <M>T_3 = {T3}.</M> Het specifieke volume volgt via de gaswet als
			<BM>v_3 = \frac(R_sT_3)(p_3) = \frac({Rs.value} \cdot {T3.value})({p3.value}) = {v3}.</BM>
			Zo is ook punt drie bekend.
		</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Reken de isentrope stap 3-4 door, gebruik makend van het feit dat stap 4-1 isobaar is.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[3]]} fields={[fields[3]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, Rs, T3, p3, p4, v4, T4 } }: Content['Solution']) {
		return <Par>Omdat stap 4-1 isobaar is geldt <M>p_4 = p_1 = {p4}.</M> De temperatuur <M>T_4</M> volgt vanuit Poisson's wet. Identiek aan hoe we <M>T_2</M> vonden geldt hier
			<BM>T_4 = T_3 \left(\frac(p_4)(p_3)\right)^(\frac(n-1)(n)) = {T3.value} \cdot \left(\frac{p4.value}{p3.value}\right)^(\frac({k}-1)({k})) = {T4}.</BM>
			Het specifieke volume <M>v_4</M> volgt wederom vanuit de gaswet als
			<BM>v_4 = \frac(R_sT_4)(p_4) = \frac({Rs.value} \cdot {T4.value})({p4.value}) = {v4}.</BM>
			Hiermee zijn alle eigenschappen bekend.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
