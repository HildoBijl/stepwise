import type { MultipleChoiceInputValue } from '@step-wise/value-types'
import { useFieldInputValue } from '@step-wise/form'
import { celsiusToKelvinOffset as TConversion, cubicMetersToLitersFactor as VConversion, kilogramsToGramsFactor as mConversion } from '@step-wise/physics-data'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateProcessStep.exercises.calculateProcessStepCompressor
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Volume', 'Temperatuur']
const rowHeads = ['Voor compressie', 'Na compressie'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="V1" label={<M>V_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="V2" label={<M>V_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
]] as const
function Problem({ solution: { gas, m, T1, V1, V2 } }: Content['Problem']) {
	return <>
		<Par>Een zuigercompressor wordt gebruikt om de druk van een voorraad {Dutch[gas]}gas op te hogen. Bij elke slag wordt <M>{m}</M> van het gas gecomprimeerd. Dit gebeurt van <M>{V1}</M> {Dutch[gas]} (het maximale volume van de zuigercompressor) tot <M>{V2}</M> (het volume waarop het ventiel open gaat). Deze compressie verloopt isentropisch. Bij aanvang is de temperatuur van het {Dutch[gas]}gas <M>{T1}.</M> Bereken de resterende eigenschappen van het gas voor/na de compressie.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Reken met behulp van de gaswet de situatie door van het gas vòòr de compressie.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0]]} fields={[fields[0]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { gas, m, T1, V1, Rs, ms, p1, V1s, T1s } }: Content['Solution']) {
		return <>
			<Par>We weten <M>V_1</M> en <M>T_1</M> al. We gaan de gaswet gebruiken om <M>p_1</M> te berekenen. Hierbij moeten alle waarden in standaard eenheden staan. Dus schrijven we op,
				<BMList>
					<BMPart>V_1 = \frac{V1}{VConversion} = {V1s},</BMPart>
					<BMPart>T_1 = {T1.value} + {TConversion.value} = {T1s},</BMPart>
					<BMPart>m = \frac{m}{mConversion} = {ms}.</BMPart>
				</BMList>
			</Par>
			<Par>Ook is de specifieke gasconstante van {Dutch[gas]} nodig. Deze kunnen we opzoeken als <BM>R_s = {Rs}.</BM></Par>
			<Par>De gaswet zegt dat <BM>pV = mR_sT.</BM> Dit toepassen op punt 1 en oplossen voor <M>p_1</M> geeft <BM>p_1 = \frac(mR_sT_1)(V_1) = \frac({ms.value} \cdot {Rs.value} \cdot {T1s.value})({V1s.value}) = {p1}.</BM> Dit komt neer op <M>p_1 = {p1.setUnit('bar')}</M>, wat op zich nog een relatief lage druk is voor een drukvat. Gelukkig gaan we met de compressor de druk verhogen.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { processMapping } }: Content['Problem']) {
		return <>
			<Par>Wat is de waarde voor <M>n</M> bij dit proces?</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="process" choices={[
					<span>Er geldt <M>n=0.</M></span>,
					<span>Er geldt <M>n=\infty.</M></span>,
					<span>Er geldt <M>n=1.</M></span>,
					<span>Er geldt <M>n=k</M>, met <M>k</M> de <M>k</M>-waarde van het betreffende gas.</span>,
				]} mapping={processMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Er is gegeven dat het proces isentropisch verloopt. Dit betekent dat de procescoëfficiënt <M>n</M> gelijk is aan de <M>k</M>-waarde van het gas.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		const choice = useFieldInputValue<MultipleChoiceInputValue>('choice')?.value
		return <>
			<StepInputArea fallback={<Par>Vind via de wet van Poisson ofwel de druk ofwel de temperatuur na de compressie.</Par>}>
				<Par>We kunnen nu via de wetten van Poisson ofwel <M>p_2</M> ofwel <M>T_2</M> berekenen. Welke wil jij berekenen? (Beide opties zijn prima.)</Par>
				<MultipleChoiceInput fieldId="choice" choices={[
					<span>Ik ga <M>p_2</M> berekenen.</span>,
					<span>Ik ga <M>T_2</M> berekenen.</span>,
				]} />
				{choice === 0 ? <>
					<Par>Prima! Wat is in dit geval de druk na de compressie?</Par>
					<QuantityInput fieldId="p2" prefix={<M>p_2=</M>} label="Druk" />
				</> : null}
				{choice === 1 ? <>
					<Par>Oké, wat is dan de temperatuur na de compressie?</Par>
					<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Temperatuur" />
				</> : null}
			</StepInputArea>
		</>
	},
	Solution({ solution: { choice, gas, V1, V2, k, p1, p2, T1s, T2 } }: Content['Solution']) {
		if (choice === undefined || choice === 0) return <Par>We gaan via Poisson's wet de druk berekenen. We weten al het volume in de begin- en eindsituatie, waardoor we de wet moeten pakken met zowel <M>p</M> als <M>V.</M> Zo vinden we dat <BM>p_1V_1^n = p_2V_2^n.</BM> De waarde van <M>n</M> is hier gelijk aan de <M>k</M>-waarde van {Dutch[gas]}, en die kunnen we opzoeken als <BM>n = k = {k}.</BM> Als we de bovenstaande wet van Poisson oplossen voor <M>p_2</M> vinden we <BM>p_2 = p_1 \frac(V_1^n)(V_2^n) = p_1 \left(\frac(V_1)(V_2)\right)^n = {p1.value} \cdot \left(\frac{V1.value}{V2.value}\right)^({k.value}) = {p2}.</BM> Dit is een sterk hogere druk dan voorheen, wat logisch is: we zijn het gas immers aan het comprimeren.</Par>
		return <Par>We gaan via Poisson's wet de temperatuur berekenen. We weten al het volume in de begin- en eindsituatie, waardoor we de wet moeten pakken met zowel <M>T</M> als <M>V.</M> Zo vinden we dat <BM>T_1V_1^(n-1) = T_2V_2^(n-1).</BM> De waarde van <M>n</M> is hier gelijk aan de <M>k</M>-waarde van {Dutch[gas]}, en die kunnen we opzoeken als <BM>n = k = {k}.</BM> Als we de bovenstaande wet van Poisson oplossen voor <M>T_2</M> vinden we <BM>T_2 = T_1 \frac(V_1^(n-1))(V_2^(n-1)) = T_1 \left(\frac(V_1)(V_2)\right)^(n-1) = {T1s.value} \cdot \left(\frac{V1.value}{V2.value}\right)^({k.value} - 1) = {T2}.</BM> Dit is een stuk warmer dan de begintemperatuur, maar dat klopt: bij compressie stijgt de temperatuur van een gas.</Par>
	},
}

// Step 4.
const step4 = {
	carryForward: { p2Final: 'p2', T2Final: 'T2' },
	Problem({ solution: { gas } }: Content['Problem']) {
		return <>
			<Par>Vind via de gaswet de resterende eigenschappen van het {Dutch[gas]}gas na de compressie.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[[
					<QuantityInput fieldId="p2Final" label={<M>p_2</M>} fullWidth />,
					fields[1][1],
					<QuantityInput fieldId="T2Final" label={<M>T_2</M>} fullWidth />,
				]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { choice, Rs, ms, p2, V2s, T2 } }: Content['Solution']) {
		if (choice === undefined || choice === 0) return <Par>We moeten alleen nog de temperatuur <M>T</M> weten. Deze vinden we via de gaswet, toegepast op punt 2. Oftewel, <BM>p_2 V_2 = m R_s T_2.</BM> Dit oplossen voor <M>T_2</M> geeft <BM>T_2 = \frac(p_2V_2)(m R_s) = \frac({p2.value} \cdot {V2s.value})({ms.value} \cdot {Rs.value}) = {T2}.</BM> Dit is een stuk warmer dan de begintemperatuur, maar dat klopt: bij compressie stijgt de temperatuur van een gas.</Par>
		return <Par>We moeten alleen nog de druk <M>p</M> weten. Deze vinden we via de gaswet, toegepast op punt 2. Oftewel, <BM>p_2 V_2 = m R_s T_2.</BM> Dit oplossen voor <M>p_2</M> geeft <BM>p_2 = \frac(m R_s T_2)(V_2) = \frac({ms.value} \cdot {Rs.value} \cdot {T2.value})({V2s.value}) = {p2}.</BM> Dit is een sterk hogere druk dan voorheen, wat logisch is: we zijn het gas immers aan het comprimeren.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: {
		fields: {
			process: {
				0: 'Nee, dit is bij een isobaar proces (constante druk). De druk is hier echter zeker niet constant.',
				1: 'Nee, dit is bij een isochoor proces (constant volume). Maar hier neemt het volume van het gas zeker af.',
				2: 'Nee, dit is bij een isotherm proces (constante temperatuur). Hier geldt echter dat de temperatuur toeneemt door de compressie.',
				3: <span>Ja! Bij een isentropisch proces geldt altijd <M>n=k.</M></span>,
			},
		}
	},
})
