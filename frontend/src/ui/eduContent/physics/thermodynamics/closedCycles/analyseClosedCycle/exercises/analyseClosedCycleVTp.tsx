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
const definition = physicsExercises.thermodynamics.closedCycles.analyseClosedCycle.exercises.analyseClosedCycleVTp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { medium, mo, p1o, T1o, V3o } }: Content['Problem']) {
	const choice = useFieldInputValue<MultipleChoiceInputValue>('choice')?.value
	return <>
		<Par>We voeren een kringproces uit met <M>{mo}</M> {Dutch[medium]}. Bij aanvang (punt 1) heeft dit gas een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> De eerste stap is een isochore opwarming. Vervolgens wordt het gas isotherm geëxpandeerd tot <M>{V3o}.</M> We koelen het gas ten slotte isobaar af tot we weer bij het beginpunt zijn.</Par>
		<Par>Bepaal of dit een positief of negatief kringproces is en bereken de betreffende factor(en).</Par>
		<StepInputArea>
			<MultipleChoiceInput fieldId="choice" choices={[
				"Dit is een positief kringproces.",
				"Dit is een negatief kringproces.",
			]} />
			{choice === 0 ? <>
				<Par>Oké, en wat is het rendement?</Par>
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
			</> : null}
			{choice === 1 ? <>
				<Par>Oké, en wat zijn de koudefactor en de warmtefactor?</Par>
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
	Solution({ solution: { m, Rs, p1, V1, T1, p2, V2, T2, p3, V3, T3 } }: Content['Solution']) {
		return <>
			<Par>In punt 1 is al gegeven dat <M>p_1 = {p1}</M> en <M>T_1 = {T1}.</M> Het volume <M>V_1</M> volgt via de gaswet als <BM>V_1 = \frac(mR_sT_1)(p_1) = \frac({m.value} \cdot {Rs.value} \cdot {T1.value})({p1.value}) = {V1}.</BM> In punt 3 was al gegeven dat <M>V_3 = {V3}.</M> Omdat proces 3-1 isobaar is geldt verder <BM>p_3 = p_1 = {p3}.</BM> Via de gaswet volgt <M>T_3</M> als <BM>T_3 = \frac(p_3V_3)(mR_s) = \frac({p3.value} \cdot {V3.value})({m.value} \cdot {Rs.value}) = {T3}.</BM> In punt 2 weten we, omdat proces 1-2 isochoor is en proces 2-3 isotherm is, dat
				<BMList>
					<BMPart>V_2 = V_1 = {V2},</BMPart>
					<BMPart>T_2 = T_3 = {T2}.</BMPart>
				</BMList>
				De gaswet geeft ten slotte <BM>p_2 = \frac(mR_sT_2)(V_2) = \frac({m.value} \cdot {Rs.value} \cdot {T2.value})({V2.value}) = {p2}.</BM> Daarmee zijn alle eigenschappen bekend.</Par>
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
	Solution({ solution: { m, cv, cp, p1, V1, T1, p2, V2, T2, V3, T3, Q12, W12, Q23, W23, Q31, W31, Wn } }: Content['Solution']) {
		return <Par>Voor de isochore stap 1-2 zijn de energiestromen
			<BMList>
				<BMPart>Q_(1-2) = mc_v\left(T_2 - T_1\right) = {m.value} \cdot {cv.value} \cdot \left({T2.value} - {T1.value}\right) = {Q12},</BMPart>
				<BMPart>W_(1-2) = {W12}.</BMPart>
			</BMList>
			Voor de isotherme stap 2-3 geldt <BM>Q_(2-3) = W_(2-3) = pV\ln\left(\frac(V_3)(V_2)\right) = {p2.value} \cdot {V2.value} \cdot \ln\left(\frac{V3.value}{V2.value}\right) = {Q23}.</BM>
			De isobare stap 3-1 heeft ten slotte
			<BMList>
				<BMPart>Q_(3-1) = mc_p\left(T_1 - T_3\right) = {m.value} \cdot {cp.value} \cdot \left({T1.value} - {T3.value}\right) = {Q31},</BMPart>
				<BMPart>W_(3-1) = p\left(V_1 - V_3\right) = {p1.value} \cdot \left({V1.value} - {V3.value}\right) = {W31}.</BMPart>
			</BMList>
			Als check controleren we de energiebalans. Zo vinden we
			<BMList>
				<BMPart>Q_(netto) = Q_(1-2) + Q_(2-3) + Q_(3-1) = {Q12.value} {Q23.value.texWithSign} {Q31.value.texWithSign} = {Wn},</BMPart>
				<BMPart>W_(netto) = W_(1-2) + W_(2-3) + W_(3-1) = {W12.value} {W23.value.texWithSign} {W31.value.texWithSign} = {Wn}.</BMPart>
			</BMList>
			Deze waarden zijn gelijk aan elkaar, dus hebben we geen rekenfout gemaakt.</Par>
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
		return <Par>De netto arbeid <M>W_(netto)</M> is positief, wat betekent dat dit een positief kringproces is. Dit betekent ook dat we het rendement kunnen berekenen. (De koudefactor en warmtefactor zijn zinloos bij een positief kringproces.)</Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken, gebaseerd op de energiestromen, het rendement.</Par>
			<StepInputArea>
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Q12, Q23, Wn, Qin, eta } }: Content['Solution']) {
		return <Par>De processtappen waarop warmte toegevoerd wordt (<M>Q \gt 0</M>) zijn stappen 1-2 en 2-3. De toegevoerde warmte is dus
			<BM>Q_(toe) = Q_(1-2) + Q_(2-3) = {Q12} + {Q23} = {Qin}.</BM>
			De netto arbeid is al bekend als <M>W_(netto) = {Wn}.</M> Hiermee volgt het rendement als
			<BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(W_(netto))(Q_(toe)) = \frac{Wn}{Qin} = {eta} = {eta.setUnit('%')}.</BM>
			Dit is niet een al te hoog rendement, maar dat valt te verwachten van zo'n onhandig proces.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: { fields: {
		choice: {
			0: <span>Ja! Het is inderdaad een positief kringproces: de pijlen in het <M>p</M>-<M>V</M>-diagram gaan met de klok mee en <M>W_(netto)</M> is positief.</span>,
			1: <span>Nee, het is geen negatief kringproces. Kijk goed of de netto arbeid <M>W_(netto) = W_(1-2) + W_(2-3) + W_(3-1)</M> positief of negatief is.</span>,
		},
		epsilon: [({ fieldReport }: Content['feedbackCheck']) => fieldReport.note?.code === 'invalidCycleFactor' ? 'Aangezien we geen negatief kringproces hebben, is het zinloos om de koudefactor te berekenen.' : undefined],
		COP: [({ fieldReport }: Content['feedbackCheck']) => fieldReport.note?.code === 'invalidCycleFactor' ? 'Om dezelfde reden heeft ook de warmtefactor geen betekenis hier.' : undefined],
	} },
})
