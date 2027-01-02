import type { MultipleChoiceInputValue } from '@step-wise/value-types'
import { useFieldInputValue } from '@step-wise/form'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.analyseClosedCycle.exercises.analyseClosedCycleTsV
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { medium, p1o, V1o, T1o, p2o } }: Content['Problem']) {
	const choice = useFieldInputValue<MultipleChoiceInputValue>('choice')?.value
	return <>
		<Par>We voeren een kringproces uit met een vaste hoeveelheid {Dutch[medium]}. Bij aanvang (punt 1) heeft dit gas een druk van <M>{p1o}</M>, een volume van <M>{V1o}</M> en een temperatuur van <M>{T1o}.</M> We comprimeren dit gas isotherm tot <M>{p2o}.</M> Vervolgens laten we het isentroop expanderen tot het beginvolume. Van hieruit warmt het gas weer op tot het beginpunt.</Par>
		<Par>Bepaal of dit een positief of negatief kringproces is en bereken de betreffende factor(en).</Par>
		<StepInputArea>
			<MultipleChoiceInput fieldId="choice" choices={[
				"Dit is een positief kringproces.",
				"Dit is een negatief kringproces.",
			]} />
			{choice === 0 ? <>
				<Par>Wat is in dat geval het rendement?</Par>
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
			</> : null}
			{choice === 1 ? <>
				<Par>Wat zijn in dat geval de koudefactor en de warmtefactor?</Par>
				<InputGroup>
					<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
					<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
				</InputGroup>
			</> : null}
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Maak een overzicht van de gaseigenschappen in elk punt.</Par>
			<StepInputArea>
				<InputTable
					colHeads={['Druk', 'Volume', 'Temperatuur']}
					rowHeads={['Punt 1', 'Punt 2', 'Punt 3']}
					fields={[[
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
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, k, p1, V1, T1, p2, V2, T2, p3, V3, T3 } }: Content['Solution']) {
		return <Par>In punt 1 is al gegeven dat <M>p_1 = {p1}</M>, <M>V_1 = {V1}</M> en <M>T_1 = {T1}.</M> De massa van het gas volgt via de gaswet als <BM>m = \frac(p_1V_1)(R_sT_1) = \frac({p1.value} \cdot {V1.value})({Rs.value} \cdot {T1.value}) = {m}.</BM> In punt 2 geldt <M>p_2 = {p2}</M> en <M>T_2 = T_1 = {T2}</M> (isotherm proces). Via de gaswet volgt <BM>V_2 = \frac(mR_sT_2)(p_2) = \frac({m.value} \cdot {Rs.value} \cdot {T2.value})({p2.value}) = {V2}.</BM> In punt 3 is al bekend dat <M>V_3 = V_1 = {V3}.</M> Via Poisson's wet <M>p_2V_2^n = p_3V_3^n</M> vinden we <M>p_3</M> als <BM>p_3 = p_2 \frac(V_2^n)(V_3^n) = p_2 \left(\frac(V_2)(V_3)\right)^n = {p2.value} \cdot \left(\frac{V2.value}{V3.value}\right)^({k}) = {p3}.</BM> Ten slotte volgt <M>T_3</M> via de gaswet als <BM>T_3 = \frac(p_3V_3)(mR_s) = \frac({p3.value} \cdot {V3.value})({m.value} \cdot {Rs.value}) = {T3}.</BM> Daarmee zijn alle eigenschappen bekend.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Maak een overzicht van de toegevoerde warmte en de geleverde arbeid in elk proces.</Par>
			<StepInputArea>
				<InputTable
					colHeads={[<span>Warmte <M>Q</M></span>, <span>Arbeid <M>W</M></span>]}
					rowHeads={['Stap 1-2', 'Stap 2-3', 'Stap 3-1']}
					fields={[[
						<QuantityInput fieldId="Q12" label={<M>Q_(1-2)</M>} fullWidth />,
						<QuantityInput fieldId="W12" label={<M>W_(1-2)</M>} fullWidth />,
					], [
						<QuantityInput fieldId="Q23" label={<M>Q_(2-3)</M>} fullWidth />,
						<QuantityInput fieldId="W23" label={<M>W_(2-3)</M>} fullWidth />,
					], [
						<QuantityInput fieldId="Q31" label={<M>Q_(3-1)</M>} fullWidth />,
						<QuantityInput fieldId="W31" label={<M>W_(3-1)</M>} fullWidth />,
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, cv, p1, V1, T1, V2, T2, T3, Q12, W12, Q23, W23, Q31, W31, Wn } }: Content['Solution']) {
		return <>
			<Par>Voor de isotherme stap 1-2 zijn de energiestromen <BM>Q_(1-2) = W_(1-2) = pV\ln\left(\frac(V_2)(V_1)\right) = {p1.value} \cdot {V1.value} \cdot \ln\left(\frac{V2.value}{V1.value}\right) = {Q12}.</BM> Voor de isentrope stap 2-3 geldt <M>Q_(2-3) = {Q23}</M> en <BM>W_(2-3) = -mc_v\left(T_3-T_2\right) = -{m.value} \cdot {cv.value} \cdot \left({T3.value} - {T2.value}\right) = {W23}.</BM> Ten slotte heeft de isochore stap 3-1 <BM>Q_(3-1) = mc_v\left(T_1 - T_3\right) = {m.value} \cdot {cv.value} \cdot \left({T1.value} - {T3.value}\right) = {Q31}</BM> en <M>W_(3-1) = {W31}.</M></Par>
			<Par>Als check controleren we de energiebalans. Zo vinden we
				<BMList>
					<BMPart>Q_(netto) = Q_(1-2) + Q_(2-3) + Q_(3-1) = {Q12.value} {Q23.value.texWithSign} {Q31.value.texWithSign} = {Wn},</BMPart>
					<BMPart>W_(netto) = W_(1-2) + W_(2-3) + W_(3-1) = {W12.value} {W23.value.texWithSign} {W31.value.texWithSign} = {Wn}.</BMPart>
				</BMList>
				Deze waarden zijn gelijk aan elkaar, dus hebben we geen rekenfout gemaakt.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bepaal of dit een positief of een negatief kringproces is.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="choice" choices={[
					"Dit is een positief kringproces.",
					"Dit is een negatief kringproces.",
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>De netto arbeid <M>W_(netto)</M> is negatief, wat betekent dat dit een negatief kringproces is. Dit betekent ook dat we de koudefactor en/of de warmtefactor kunnen berekenen. (Het rendement is betekenisloos bij een negatief kringproces.)</Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken, gebaseerd op de energiestromen, de koudefactor en de warmtefactor.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
					<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Wn, Q12, Qin, Qout, epsilon, COP } }: Content['Solution']) {
		return <Par>De processtappen waarop warmte toegevoerd wordt (<M>Q \gt 0</M>) is alleen stap 3-1. De toegevoerde warmte is dus <M>Q_(toe) = Q_(3-1) = {Qin}.</M> De netto arbeid is al bekend als <M>W_(netto) = {Wn}.</M> Hiermee volgt de koudefactor als
			<BM>\varepsilon = \frac(\rm nuttig)(\rm invoer) = \frac(Q_(toe))(W_(netto)) = \frac{Qin}{Wn.abs()} = {epsilon}.</BM>
			Voor de warmtefactor moeten we kijken naar de stappen waarop warmte afgevoerd wordt. Dit is alleen stap 1-2. De afgevoerde warmte is dus <M>Q_(af) = Q_(1-2) = {Qout}.</M> (We negeren hier het minteken omdat we al in woorden zeggen dat dit afgevoerde warmte is.) Dit zorgt voor een warmtefactor van
			<BM>\varepsilon_w = \frac(\rm nuttig)(\rm invoer) = \frac(Q_(af))(W_(netto)) = \frac{Qout}{Wn.abs()} = {COP}.</BM>
			Of we hadden kunnen gebruiken dat de warmtefactor altijd één hoger is dan de koudefactor. Dat was hier sneller geweest. Bovenstaande factoren zijn overigens niet bepaald hoog. Het is immers ook geen heel efficiënt kringproces.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: { fields: {
		choice: {
			0: <span>Nee, het is geen positief kringproces. Kijk goed of de netto arbeid <M>W_(netto) = W_(1-2) + W_(2-3) + W_(3-1)</M> positief of negatief is.</span>,
			1: <span>Ja! Het is inderdaad een negatief kringproces: de pijlen in het <M>p</M>-<M>V</M>-diagram gaan tegen de klok in en <M>W_(netto)</M> is negatief.</span>,
		},
		eta: [({ fieldReport }: Content['feedbackCheck']) => fieldReport.note?.code === 'invalidCycleFactor' ? 'Aangezien we geen positief kringproces hebben, is het zinloos om het rendement te berekenen.' : undefined],
	} },
})
