import type { MultipleChoiceInputValue } from '@step-wise/value-types'
import { useFieldInputValue } from '@step-wise/form'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { InputTable, Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.analyseClosedCycle.exercises.analyseClosedCycleSTST
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { medium, mo, p1o, V1o, p2o, p4o } }: Content['Problem']) {
	const choice = useFieldInputValue<MultipleChoiceInputValue>('choice')?.value
	return <>
		<Par>We voeren een Carnot-proces uit met <M>{mo}</M> {Dutch[medium]}. Bij aanvang (punt 1) heeft dit gas een druk van <M>{p1o}</M> en een volume van <M>{V1o}.</M> Het wordt eerst isentroop gecomprimeerd tot <M>{p2o},</M> vervolgens isotherm gecomprimeerd, daarna isentroop geëxpandeerd naar <M>{p4o}</M> en uiteindelijk weer isotherm geëxpandeerd tot het beginpunt.</Par>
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
					rowHeads={['Punt 1', 'Punt 2', 'Punt 3', 'Punt 4']}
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
					], [
						<QuantityInput fieldId="p4" label={<M>p_4</M>} fullWidth />,
						<QuantityInput fieldId="V4" label={<M>V_4</M>} fullWidth />,
						<QuantityInput fieldId="T4" label={<M>T_4</M>} fullWidth />,
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, k, p1, V1, T1, p2, V2, T2, p3, V3, T3, p4, V4, T4 } }: Content['Solution']) {
		return <>
			<Par>
				In punt 1 weten we al dat <M>p_1 = {p1}</M> en <M>V_1 = {V1}.</M> Via de gaswet vinden we
				<BM>T_1 = \frac(p_1V_1)(mR_s) = \frac({p1.value} \cdot {V1.value})({m.value} \cdot {Rs.value}) = {T1}.</BM>
				In punt 2 was al gegeven dat <M>p_2 = {p2}.</M> Via Poisson's wet <M>p_1V_1^n = p_2V_2^n</M> en <M>n = k = {k}</M> vinden we
				<BM>V_2 = \left(\frac(p_1)(p_2)\right)^(\frac(1)(n)) V_1 = \left(\frac{p1.value}{p2.value}\right)^(\frac{1}{k}) \cdot {V1.value} = {V2}.</BM>
				De temperatuur <M>T_2</M> volgt via de gaswet als
				<BM>T_2 = \frac(p_2V_2)(mR_s) = \frac({p2.value} \cdot {V2.value})({m.value} \cdot {Rs.value}) = {T2}.</BM>
				In punt 4 weten we dat <M>p_4 = {p4}</M> en <M>T_4 = T_1 = {T4}</M> (isotherm proces). Via de gaswet volgt
				<BM>V_4 = \frac(mR_sT_4)(p_4) = \frac({m.value} \cdot {Rs.value} \cdot {T4.value})({p4.value}) = {V4}.</BM>
				Voor punt 3 geldt <M>T_3 = T_2 = {T3}</M> (isotherm proces). Proces 3-4 is isentroop, zodat we via <M>T_3V_3^(n-1) = T_4V_4^(n-1)</M> kunnen vinden dat
				<BM>V_3 = \left(\frac(T_4)(T_3)\right)^(\frac(1)(n-1)) V_4 = \left(\frac{T4.value}{T3.value}\right)^(\frac(1)({k}-1)) \cdot {V4.value} = {V3}.</BM>
				Ten slotte volgt via de gaswet <M>p_3</M> als
				<BM>p_3 = \frac(mR_sT_3)(V_3) = \frac({m.value} \cdot {Rs.value} \cdot {T3.value})({V3.value}) = {p3}.</BM> Daarmee zijn alle eigenschappen bekend.
			</Par>
		</>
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
					rowHeads={['Stap 1-2', 'Stap 2-3', 'Stap 3-4', 'Stap 4-1']}
					fields={[[
						<QuantityInput fieldId="Q12" label={<M>Q_(1-2)</M>} fullWidth />,
						<QuantityInput fieldId="W12" label={<M>W_(1-2)</M>} fullWidth />,
					], [
						<QuantityInput fieldId="Q23" label={<M>Q_(2-3)</M>} fullWidth />,
						<QuantityInput fieldId="W23" label={<M>W_(2-3)</M>} fullWidth />,
					], [
						<QuantityInput fieldId="Q34" label={<M>Q_(3-4)</M>} fullWidth />,
						<QuantityInput fieldId="W34" label={<M>W_(3-4)</M>} fullWidth />,
					], [
						<QuantityInput fieldId="Q41" label={<M>Q_(4-1)</M>} fullWidth />,
						<QuantityInput fieldId="W41" label={<M>W_(4-1)</M>} fullWidth />,
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, cv, V1, T1, p2, V2, T2, T3, V3, p4, V4, T4, Q12, W12, Q23, W23, Q34, W34, Q41, W41, Wn } }: Content['Solution']) {
		return <>
			<Par>
				Voor de isentrope stap 1-2 zijn de energiestromen
				<BMList>
					<BMPart>Q_(1-2) = {Q12},</BMPart>
					<BMPart>W_(1-2) = -mc_v\left(T_2-T_1\right) = -{m.value} \cdot {cv.value} \cdot \left({T2.value} - {T1.value}\right) = {W12}.</BMPart>
				</BMList>
				Voor de isotherme stap 2-3 hebben we
				<BM>Q_(2-3) = W_(2-3) = pV\ln\left(\frac(V_3)(V_2)\right) = {p2.value} \cdot {V2.value} \cdot \ln\left(\frac{V3.value}{V2.value}\right) = {Q23}.</BM>
				Voor de isentrope stap 3-4 geldt
				<BMList>
					<BMPart>Q_(3-4) = {Q34},</BMPart>
					<BMPart>W_(3-4) = -mc_v\left(T_4-T_3\right) = -{m.value} \cdot {cv.value} \cdot \left({T4.value} - {T3.value}\right) = {W34}.</BMPart>
				</BMList>
				Ten slotte vinden we voor de isotherme stap 4-1,
				<BM>Q_(4-1) = W_(4-1) = pV\ln\left(\frac(V_1)(V_4)\right) = {p4.value} \cdot {V4.value} \cdot \ln\left(\frac{V1.value}{V4.value}\right) = {Q41}.</BM>
			</Par>
			<Par>
				Als check controleren we de energiebalans. Zo zien we
				<BMList>
					<BMPart>Q_(netto) = Q_(1-2) + Q_(2-3) + Q_(3-4) + Q_(4-1) = {Q12.value} {Q23.value.texWithSign} {Q34.value.texWithSign} {Q41.value.texWithSign} = {Wn},</BMPart>
					<BMPart>W_(netto) = W_(1-2) + W_(2-3) + W_(3-4) + W_(4-1) = {W12.value} {W23.value.texWithSign} {W34.value.texWithSign} {W41.value.texWithSign} = {Wn}.</BMPart>
				</BMList>
				Deze waarden zijn gelijk aan elkaar, dus hebben we geen rekenfout gemaakt.
			</Par>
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
	Solution({ solution: { Wn, T1, T2, Q23, Qin, Qout, epsilon, COP } }: Content['Solution']) {
		return <Par>De processtappen waarop warmte toegevoerd wordt (<M>Q \gt 0</M>) is alleen stap 4-1. De toegevoerde warmte is dus <M>Q_(toe) = Q_(4-1) = {Qin}.</M> De netto arbeid is al bekend als <M>W_(netto) = {Wn}.</M> Hiermee volgt de koudefactor als
			<BM>\varepsilon = \frac(\rm nuttig)(\rm invoer) = \frac(Q_(toe))(W_(netto)) = \frac{Qin}{Wn.abs()} = {epsilon}.</BM>
			Voor de warmtefactor moeten we kijken naar de stappen waarop warmte afgevoerd wordt. Dit is alleen stap 2-3. De afgevoerde warmte is dus <M>Q_(af) = Q_(2-3) = {Qout}.</M> (We negeren hier het minteken omdat we al in woorden zeggen dat dit afgevoerde warmte is.) Dit zorgt voor een warmtefactor van
			<BM>\varepsilon_w = \frac(\rm nuttig)(\rm invoer) = \frac(Q_(af))(W_(netto)) = \frac{Qout}{Wn.abs()} = {COP}.</BM>
			Of we hadden kunnen gebruiken dat de warmtefactor altijd één hoger is dan de koudefactor. Dat was hier sneller geweest.
			<SubHead>Short-cut</SubHead>
			Merk op dat dit een Carnot-proces is. Voor een Carnot-proces kunnen we ook de koudefactor en warmtefactor vinden via
			<BMList>
				<BMPart>\varepsilon_C = \frac(T_(min))(T_(max) - T_(min)) = \frac({T1.value})({T2.value} - {T1.value}) = {epsilon},</BMPart>
				<BMPart>\varepsilon_(w_C) = \frac(T_(max))(T_(max) - T_(min)) = \frac({T2.value})({T2.value} - {T1.value}) = {COP}.</BMPart>
			</BMList>
			Dit was een stuk sneller geweest. Deze short-cut werkt echter alleen voor Carnot-processen, en kan dus niet altijd toegepast worden.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: { fields: {
		choice: {
			0: <span>Nee, het is geen positief kringproces. Kijk goed of de netto arbeid <M>W_(netto) = W_(1-2) + W_(2-3) + W_(3-4) + W_(4-1)</M> positief of negatief is.</span>,
			1: <span>Ja! Het is inderdaad een negatief kringproces: de pijlen in het <M>p</M>-<M>V</M>-diagram gaan tegen de klok in en <M>W_(netto)</M> is negatief.</span>,
		},
		eta: [({ fieldReport }: Content['feedbackCheck']) => fieldReport.note?.code === 'invalidCycleFactor' ? 'Aangezien we geen positief kringproces hebben, is het zinloos om het rendement te berekenen.' : undefined],
	} },
})
