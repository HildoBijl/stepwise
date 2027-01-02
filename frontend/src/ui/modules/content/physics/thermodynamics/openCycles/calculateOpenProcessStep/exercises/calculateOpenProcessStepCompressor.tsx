import type { MultipleChoiceInputValue } from '@step-wise/value-types'
import { useFieldInputValue } from '@step-wise/form'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateOpenProcessStep.exercises.calculateOpenProcessStepCompressor
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Specifiek volume', 'Temperatuur']
const rowHeads = ['Voor de compressie', 'Na de compressie'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="v1" label={<M>v_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="v2" label={<M>v_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
]] as const
function Problem({ solution: { p1o, p2o, T1o, n } }: Content['Problem']) {
	return <>
		<Par>In een centrifugaalcompressor wordt lucht continue gecomprimeerd. Bij de ingang van de compressor heeft de lucht een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> De compressor levert lucht op een druk van <M>{p2o}.</M> De compressie gebeurt niet isentropisch: ga uit van een procescoëfficiënt van <M>n = {n}.</M></Par>
		<Par>Bereken het specifieke volume van de geleverde druk. Bereken ook andere relevante parameters.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de toestand van de lucht voor de compressie door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0]]} fields={[fields[0]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, p1, v1, T1 } }: Content['Solution']) {
		return <Par>De gaswet voor open systemen zegt <BM>p_1v_1 = R_sT_1.</BM> De enige onbekende is <M>v_1.</M> Deze vinden we via <BM>v_1 = \frac(R_sT_1)(p_1) = \frac({Rs.value} \cdot {T1.value})({p1.value}) = {v1}.</BM> Dit komt overeen met een dichtheid van <M>{v1.invert()}.</M> Dat is op zich een logisch getal: het is iets hoger dan de normale dichtheid van lucht, omdat de druk ook iets hoger is.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		const choice = useFieldInputValue<MultipleChoiceInputValue>('choice')?.value
		return <>
			<StepInputArea fallback={<Par>Vind via de wet van Poisson ofwel het specifieke volume ofwel de temperatuur na de compressie.</Par>}>
				<Par>We kunnen nu via de wetten van Poisson ofwel <M>v_2</M> ofwel <M>T_2</M> berekenen. Welke wil jij berekenen? (Beide opties zijn prima.)</Par>
				<MultipleChoiceInput fieldId="choice" choices={[
					<span>Ik ga <M>v_2</M> berekenen.</span>,
					<span>Ik ga <M>T_2</M> berekenen.</span>,
				]} />
				{choice === 0 ? <>
					<Par>Prima! Wat is dan het specifieke volume na de compressie?</Par>
					<QuantityInput fieldId="v2" prefix={<M>v_2=</M>} label="Specifiek volume" />
				</> : null}
				{choice === 1 ? <>
					<Par>Oké, wat is dan de temperatuur na de compressie?</Par>
					<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Temperatuur" />
				</> : null}
			</StepInputArea>
		</>
	},
	Solution({ solution: { choice, n, p1, p2, v1, v2, T1, T2 } }: Content['Solution']) {
		if (choice === undefined || choice === 0) return <Par>We gaan via Poisson's wet het specifieke volume berekenen. We weten al de druk in de begin- en eindsituatie, waardoor we de wet moeten pakken met zowel <M>p</M> als <M>v.</M> Poisson's wet zegt dat <BM>p_1v_1^n = p_2v_2^n.</BM> Hierbij is de procescoëfficiënt gegeven als <M>n = {n}.</M> De oplossing voor <M>v_2</M> volgt via
			<BMList>
				<BMPart>v_2^n = \frac(p_1)(p_2) v_1^n,</BMPart>
				<BMPart>v_2 = \left(\frac(p_1)(p_2) v_1^n\right)^(\frac(1)(n)) = \left(\frac(p_1)(p_2)\right)^(\frac(1)(n)) v_1 = \left(\frac{p1.value}{p2.value}\right)^(\frac(1){n.value}) \cdot {v1.value} = {v2}.</BMPart>
			</BMList>
			Dit is een stuk lager dan voorheen, wat logisch is: het hele doel van lucht comprimeren is het specifiek volume lager te krijgen, zodat je meer lucht in dezelfde ruimte hebt.</Par>

		return <Par>We gaan via Poisson's wet de temperatuur berekenen. We weten al het volume in de begin- en eindsituatie, waardoor we de wet moeten pakken met zowel <M>p</M> als <M>T.</M> Zo vinden we dat <BM>\frac(T_1^n)(p_1^(n-1)) = \frac(T_2^n)(p_2^(n-1)).</BM> Hierbij is de procescoëfficiënt gegeven als <M>n = {n}.</M> De oplossing voor <M>T_2</M> volgt via
			<BMList>
				<BMPart>T_2^n = T_1^n \frac(p_2^(n-1))(p_1^(n-1)) = T_1^n \left(\frac(p_2)(p_1)\right)^(n-1),</BMPart>
				<BMPart>T_2 = \left(T_1^n \left(\frac(p_2)(p_1)\right)^(n-1)\right)^(\frac(1)(n)) = T_1 \left(\frac(p_2)(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \cdot \left(\frac{p2.value}{p1.value}\right)^(\frac({n.value}-1)({n.value})) = {T2}.</BMPart>
			</BMList>
			Dit is een stuk warmer dan de temperatuur hiervoor. Dit is logisch: van compressie wordt lucht doorgaans warmer.</Par>
	},
}

// Step 3.
const step3 = {
	carryForward: { v2Final: 'v2', T2Final: 'T2' },
	Problem() {
		return <>
			<Par>Vind via de gaswet de resterende eigenschappen van de lucht na de compressie.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[[
					fields[1][0],
					<QuantityInput fieldId="v2Final" label={<M>v_2</M>} fullWidth />,
					<QuantityInput fieldId="T2Final" label={<M>T_2</M>} fullWidth />,
				]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { choice, Rs, p2, v2, T2 } }: Content['Solution']) {

		if (choice === undefined || choice === 0) return <Par>We moeten alleen nog de temperatuur <M>T_2</M> weten. Deze vinden we via de gaswet, toegepast op punt 2. Oftewel, <BM>p_2 v_2 = R_s T_2.</BM> Dit oplossen voor <M>T_2</M> geeft <BM>T_2 = \frac(p_2v_2)(R_s) = \frac({p2.value} \cdot {v2.value})({Rs.value}) = {T2}.</BM> Dit is een stuk warmer dan de temperatuur hiervoor. Dit is logisch: van compressie wordt lucht doorgaans warmer.</Par>

		return <Par>We moeten alleen nog het specifieke volume <M>v_2</M> weten. Deze vinden we via de gaswet, toegepast op punt 2. Oftewel, <BM>p_2 v_2 = R_s T_2.</BM> Dit oplossen voor <M>v_2</M> geeft <BM>v_2 = \frac(R_s T_2)(p_2) = \frac({Rs.value} \cdot {T2.value})({p2.value}) = {v2}.</BM> Dit is een stuk lager dan voorheen, wat logisch is: het hele doel van lucht comprimeren is het specifiek volume lager te krijgen, zodat je meer lucht in dezelfde ruimte hebt.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
