import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepHint, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, List, Table, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.createClosedCycleEnergyOverview.exercises.createClosedCycleEnergyOverviewVTp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = [<span>Warmte <M>Q</M></span>, <span>Arbeid <M>W</M></span>]
const rowHeads = ['Stap 1-2', 'Stap 2-3', 'Stap 3-1'] as const
const fields = [[
	<QuantityInput fieldId="Q12" label={<M>Q_(1-2)</M>} fullWidth />,
	<QuantityInput fieldId="W12" label={<M>W_(1-2)</M>} fullWidth />,
], [
	<QuantityInput fieldId="Q23" label={<M>Q_(2-3)</M>} fullWidth />,
	<QuantityInput fieldId="W23" label={<M>W_(2-3)</M>} fullWidth />,
], [
	<QuantityInput fieldId="Q31" label={<M>Q_(3-1)</M>} fullWidth />,
	<QuantityInput fieldId="W31" label={<M>W_(3-1)</M>} fullWidth />,
]] as const
function Problem({ solution: { medium, m, p1, V1, T1, p2, V2, T2, p3, V3, T3 } }: Content['Problem']) {
	return <>
		<Par>We voeren een kringproces uit met <M>{m}</M> {Dutch[medium]}. Hiermee doorlopen we drie stappen:</Par>
		<List>
			<List.Item>{'Stap 1-2: een isochore opwarming.'}</List.Item>
			<List.Item>{'Stap 2-3: een isotherme expansie.'}</List.Item>
			<List.Item>{'Stap 3-1: een isobare koeling.'}</List.Item>
		</List>
		<Par>Op elk van de punten 1, 2 en 3 heeft het gas de volgende eigenschappen.</Par>
		<Table colHeads={['Druk', 'Volume', 'Temperatuur']} rowHeads={['Punt 1', 'Punt 2', 'Punt 3']} fields={[[<M>{p1.setUnit('bar')}</M>, <M>{V1}</M>, <M>{T1}</M>], [<M>{p2.setUnit('bar')}</M>, <M>{V2}</M>, <M>{T2}</M>], [<M>{p3.setUnit('bar')}</M>, <M>{V3}</M>, <M>{T3}</M>]]} style={{ minWidth: '500px', maxWidth: '540px' }} />
		<Par>Bereken de toegevoerde warmte <M>Q</M> en de door het gas geleverde arbeid <M>W</M> bij elke stap.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
			<StepHint><Par>Tip: controleer of de energiebalans klopt voor je resultaten.</Par></StepHint>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bekijk eerst stap 1-2. Bij deze stap wordt het gas <strong>isochoor</strong> verwarmd. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q12" prefix={<M>Q_(1-2) =</M>} label="Warmte" />
					<QuantityInput fieldId="W12" prefix={<M>W_(1-2) =</M>} label="Arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, T1, T2, cv, Q12, W12 } }: Content['Solution']) {
		return <Par>Bij een isochore stap geldt <M>W_(1-2) = {W12}.</M> We hoeven dus alleen <M>Q_(1-2)</M> te berekenen. Dit gaat het makkelijkst via <BM>Q_(1-2) = mc_v\left(T_2 - T_1\right) = {m.value} \cdot {cv.value} \cdot \left({T2.value} - {T1.value}\right) = {Q12}.</BM> Hiermee is de eerste stap doorgerekend.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bekijk vervolgens stap 2-3. Bij deze stap wordt het gas <strong>isotherm</strong> gecomprimeerd. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q23" prefix={<M>Q_(2-3) =</M>} label="Warmte" />
					<QuantityInput fieldId="W23" prefix={<M>W_(2-3) =</M>} label="Arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p2, V2, V3, Q23, W23 } }: Content['Solution']) {
		return <Par>Er zijn wederom meerdere formules om te gebruiken. We vinden <M>Q_(2-3)</M> het makkelijkst via <BM>Q_(2-3) = pV\ln\left(\frac(V_3)(V_2)\right) = {p2.value} \cdot {V2.value} \cdot \ln\left(\frac{V3.value}{V2.value}\right) = {Q23}.</BM> Omdat het een isotherm proces is geldt verder <M>W_(2-3) = Q_(2-3) = {W23}.</M> Hiermee is ook deze stap klaar.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Ten slotte is er stap 3-1. Hier wordt het gas <strong>isobaar</strong> afgekoeld. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q31" prefix={<M>Q_(3-1) =</M>} label="Warmte" />
					<QuantityInput fieldId="W31" prefix={<M>W_(3-1) =</M>} label="Arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, V1, T1, p3, V3, T3, cp, Q12, W12, Q23, W23, Q31, W31, Qn, Wn } }: Content['Solution']) {
		return <>
			<Par>Er zijn meerdere formules die we kunnen gebruiken, maar het makkelijkst hier zijn
				<BMList>
					<BMPart>Q_(3-1) = mc_p\left(T_1-T_3\right) = {m.value} \cdot {cp.value} \cdot \left({T1.value} - {T3.value}\right) = {Q31},</BMPart>
					<BMPart>W_(3-1) = p\left(V_1-V_3\right) = {p3.value} \cdot \left({V1.value} - {V3.value}\right) = {W31}.</BMPart>
				</BMList>
				Daarmee is alles doorgerekend.</Par>
			<Par>Als controle kunnen we nog kijken of de energiebalans klopt. De totaal netto toegevoerde warmte is <BM>Q_(netto) = Q_(1-2) + Q_(2-3) + Q_(3-1) = {Q12.value} {Q23.value.texWithSign} {Q31.value.texWithSign} = {Qn}.</BM> Dit moet gelijk zijn aan de totaal netto geleverde arbeid, welke gelijk is aan <BM>W_(netto) = W_(1-2) + W_(2-3) + W_(3-1) = {W12.value} {W23.value.texWithSign} {W31.value.texWithSign} = {Wn}.</BM> We zien dat dit inderdaad gelijk aan elkaar is, dus we hebben geen rekenfout gemaakt. Ook zien we dat het een positief kringproces betreft.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
