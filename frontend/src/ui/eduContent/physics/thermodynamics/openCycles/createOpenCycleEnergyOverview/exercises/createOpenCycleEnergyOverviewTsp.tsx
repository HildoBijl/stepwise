import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, List, Table, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.createOpenCycleEnergyOverview.exercises.createOpenCycleEnergyOverviewTsp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = [<span>Specifieke warmte <M>q</M></span>, <span>Specifieke technische arbeid <M>w_t</M></span>]
const rowHeads = ['Stap 1-2', 'Stap 2-3', 'Stap 3-1'] as const
const fields = [[
	<QuantityInput fieldId="q12" label={<M>q_(1-2)</M>} fullWidth />,
	<QuantityInput fieldId="wt12" label={<M>w_(t,1-2)</M>} fullWidth />,
], [
	<QuantityInput fieldId="q23" label={<M>q_(2-3)</M>} fullWidth />,
	<QuantityInput fieldId="wt23" label={<M>w_(t,2-3)</M>} fullWidth />,
], [
	<QuantityInput fieldId="q31" label={<M>q_(3-1)</M>} fullWidth />,
	<QuantityInput fieldId="wt31" label={<M>w_(t,3-1)</M>} fullWidth />,
]] as const
function Problem({ solution: { medium, p1, v1, T1, p2, v2, T2, p3, v3, T3 } }: Content['Problem']) {
	return <>
		<Par>We voeren een open kringproces uit met {Dutch[medium]}. Hierin doorloopt het gas drie stappen:</Par>
		<List>
			<List.Item>{'Stap 1-2: een isotherme compressie.'}</List.Item>
			<List.Item>{'Stap 2-3: een isentrope expansie.'}</List.Item>
			<List.Item>{'Stap 3-1: een isobare opwarming.'}</List.Item>
		</List>
		<Par>Op elk van de punten 1, 2 en 3 heeft het gas de volgende eigenschappen.</Par>
		<Table colHeads={['Druk', 'Specifiek volume', 'Temperatuur']} rowHeads={['Punt 1', 'Punt 2', 'Punt 3']} fields={[[<M>{p1.setUnit('bar')}</M>, <M>{v1}</M>, <M>{T1}</M>], [<M>{p2.setUnit('bar')}</M>, <M>{v2}</M>, <M>{T2}</M>], [<M>{p3.setUnit('bar')}</M>, <M>{v3}</M>, <M>{T3}</M>]]} style={{ minWidth: '500px', maxWidth: '540px' }} />
		<Par>Bereken de toegevoerde specifieke warmte <M>q</M> en de door het gas geleverde specifieke technische arbeid <M>w_t</M> bij elke stap.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
			<Par>Tip: controleer of de energiebalans klopt voor je resultaten.</Par>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bekijk eerst stap 1-2. Bij deze stap wordt het gas <strong>isotherm</strong> gecomprimeerd. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde technische arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q12" prefix={<M>q_(1-2) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt12" prefix={<M>w_(t,1-2) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, v1, v2, q12, wt12 } }: Content['Solution']) {
		return <Par>Er zijn meerdere manieren om dit uit te rekenen. We kunnen bijvoorbeeld de warmte <M>q_(1-2)</M> berekenen via <BM>q_(1-2) = pv\ln\left(\frac(v_2)(v_1)\right) = {p1.value} \cdot {v1.value} \cdot \ln\left(\frac{v2.value}{v1.value}\right) = {q12}.</BM> Omdat het een isotherm proces is geldt verder <M>w_(t,1-2) = q_(1-2) = {wt12}.</M> Hiermee is de eerste stap doorgerekend.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bekijk vervolgens stap 2-3. Bij deze stap wordt het gas <strong>isentroop</strong> geëxpandeerd. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde technische arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q23" prefix={<M>q_(2-3) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt23" prefix={<M>w_(t,2-3) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T2, T3, cp, q23, wt23 } }: Content['Solution']) {
		return <Par>Bij een isentroop proces is er per definitie geen warmte toegevoerd. Er geldt dus <M>q_(2-3) = {q23}.</M> De technische arbeid is te berekenen als <BM>w_(t,2-3) = -c_p\left(T_3-T_2\right) = -{cp.value} \cdot \left({T3.value} - {T2.value}\right) = {wt23}.</BM> Hiermee is ook deze stap klaar.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Ten slotte is er stap 3-1. Hier wordt het gas <strong>isobaar</strong> opgewarmd. Bereken met behulp van de gegeven waarden de toegevoerde warmte en de door het gas geleverde technische arbeid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q31" prefix={<M>Q_(3-1) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt31" prefix={<M>W_(3-1) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T3, cp, q12, wt12, q23, wt23, q31, wt31, qn, wn } }: Content['Solution']) {
		return <>
			<Par>Bij een isobare stap geldt <M>w_(t,3-1) = {wt31}.</M> We hoeven dus alleen <M>q_(3-1)</M> te berekenen. Dit gaat het makkelijkst via <BM>q_(3-1) = c_p\left(T_1 - T_3\right) = {cp.value} \cdot \left({T1.value} - {T3.value}\right) = {q31}.</BM> Daarmee is alles doorgerekend.</Par>
			<Par>Als controle kunnen we nog kijken of de energiebalans klopt. De totaal netto toegevoerde warmte is <BM>q_(netto) = q_(1-2) + q_(2-3) + q_(3-1) = {q12.value} {q23.value.texWithSign} {q31.value.texWithSign} = {qn}.</BM> Dit moet gelijk zijn aan de totaal netto geleverde arbeid, welke gelijk is aan <BM>w_(netto) = w_(t,1-2) + w_(t,2-3) + w_(t,3-1) = {wt12.value} {wt23.value.texWithSign} {wt31.value.texWithSign} = {wn}.</BM> We zien dat dit inderdaad gelijk aan elkaar is, dus we hebben geen rekenfout gemaakt. Ook zien we dat het een negatief kringproces betreft.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
