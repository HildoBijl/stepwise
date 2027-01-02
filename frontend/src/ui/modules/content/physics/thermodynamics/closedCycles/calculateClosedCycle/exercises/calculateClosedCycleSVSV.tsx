import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateClosedCycle.exercises.calculateClosedCycleSVSV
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
function Problem({ solution: { p1o, V1o, T1o, p2o, p3o } }: Content['Problem']) {
	return <>
		<Par>We bekijken een viertaktmotor die een Otto-cyclus uitvoert. Eerst zuigt de motor <M>{V1o}</M> lucht aan op <M>{p1o}</M> en <M>{T1o}</M> (punt 1). Bij het omhoog gaan van de zuiger wordt deze lucht isentropisch gecomprimeerd tot <M>{p2o}.</M> Vervolgens vindt de verbranding plaats, die de druk isochoor verder ophoogt tot <M>{p3o}.</M> Hierna wordt de zuiger isentropisch weer terug omlaag geduwd tot het beginvolume. Ten slotte wordt de lucht uitgestoten en wordt weer verse lucht aangezogen. (Je kunt deze stap zien als "isochore koeling".) Bereken de gaseigenschappen voor elk punt in dit kringproces.</Par>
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
	Solution({ solution: { m, Rs, k, p1, V1, T1, p2, V2, T2 } }: Content['Solution']) {
		return <>
			<Par>
				In punt 1 is alles bekend behalve de massa. Het is dus handig om hieruit de massa te berekenen. Via de gaswet vinden we
				<BM>m = \frac(p_1V_1)(R_sT_1) = \frac({p1.value} \cdot {V1.value})({Rs.value} \cdot {T1.value}) = {m}.</BM>
				In punt 2 was al gegeven dat <M>p_2 = {p2}.</M> Omdat proces 1-2 isentroop is geldt hierbij <M>n = k</M> en voor lucht geldt <M>k = {k}.</M> Via Poisson's wet <M>p_1V_1^n = p_2V_2^n</M> vinden we zo
				<BMList>
					<BMPart>V_2^n = \frac(p_1)(p_2) V_1^n,</BMPart>
					<BMPart>V_2 = \left(\frac(p_1)(p_2) V_1^n\right)^(\frac(1)(n)) = \left(\frac(p_1)(p_2)\right)^(\frac(1)(n)) V_1 = \left(\frac{p1.value}{p2.value}\right)^(\frac{1}{k}) \cdot {V1.value} = {V2}.</BMPart>
				</BMList>
				De temperatuur <M>T_2</M> volgt via de gaswet als
				<BM>T_2 = \frac(p_2V_2)(mR_s) = \frac({p2.value} \cdot {V2.value})({m.value} \cdot {Rs.value}) = {T2}.</BM>
				Hiermee is ook punt 2 doorgerekend.
				<SubHead>Short-cut</SubHead>
				We konden <M>T_2</M> ook vinden met de kennis dat <M>\frac(pV)(T)</M> constant blijft. Oftewel,
				<BMList>
					<BMPart>\frac(p_1V_1)(T_1) = \frac(p_2V_2)(T_2),</BMPart>
					<BMPart>T_2 = \frac(p_1)(p_2) \cdot \frac(V_1)(V_2) \cdot T_1 = \frac{p1.value}{p2.value} \cdot \frac{V1.value}{V2.value} \cdot {T1.value} = {T2}.</BMPart>
				</BMList>
				Het voordeel is dat we nu de massa van het gas niet hoefden te berekenen. Desondanks is de massa bij de latere stappen ook handig (hoewel deze short-cut daar ook werkt) dus is het mooi dat we deze nu weten.
			</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>In punt 3 is de druk gegeven. Gebruik dit om het isochore proces 2-3 door te rekenen.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[2]]} fields={[fields[2]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, p3, V3, T3 } }: Content['Solution']) {
		return <Par>Gegeven is dat <M>p_3 = {p3}.</M> Omdat proces 2-3 isochoor is geldt verder <M>V_3 = V_2 = {V3}.</M> Via de gaswet volgt <BM>T_3 = \frac(p_3V_3)(mR_s) = \frac({p3.value} \cdot {V3.value})({m.value} \cdot {Rs.value}) = {T3}.</BM> Daarmee is punt 3 bekend.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Gebruik het feit dat proces 3-4 isentroop is en proces 4-1 isochoor om punt 4 door te rekenen.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[3]]} fields={[fields[3]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, k, p3, V3, p4, V4, T4 } }: Content['Solution']) {
		return <Par>
			Omdat proces 4-1 isotherm is geldt <M>V_4 = V_1 = {V4}.</M> Proces 3-4 is isentroop, wat betekent dat we Poisson's wet moeten gebruiken. Via <M>p_3V_3^n = p_4V_4^n</M> vinden we zo
			<BM>p_4 = p_3 \frac(V_3^n)(V_4^n) = p_3 \left(\frac(V_3)(V_4)\right)^n = {p3.value} \cdot \left(\frac{V3.value}{V4.value}\right)^{k} = {p4}.</BM>
			Ten slotte volgt via de gaswet <M>T_4</M> als
			<BM>T_4 = \frac(p_4V_4)(mR_s) = \frac({p4.value} \cdot {V4.value})({m.value} \cdot {Rs.value}) = {T4}.</BM>
			En zo is het probleem volledig opgelost.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
