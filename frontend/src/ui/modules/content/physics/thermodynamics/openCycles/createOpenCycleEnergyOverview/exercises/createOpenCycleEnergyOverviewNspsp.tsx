import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, List, Table, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.createOpenCycleEnergyOverview.exercises.createOpenCycleEnergyOverviewNspsp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = [<span>Specifieke warmte <M>q</M></span>, <span>Specifieke technische arbeid <M>w_t</M></span>]
const rowHeads = ['Stap 1-2', 'Stap 2-3', 'Stap 3-4', 'Stap 4-1'] as const
const fields = [[
	<QuantityInput fieldId="q12" label={<M>q_(1-2)</M>} fullWidth />,
	<QuantityInput fieldId="wt12" label={<M>w_(t,1-2)</M>} fullWidth />,
], [
	<QuantityInput fieldId="q23" label={<M>q_(2-3)</M>} fullWidth />,
	<QuantityInput fieldId="wt23" label={<M>w_(t,2-3)</M>} fullWidth />,
], [
	<QuantityInput fieldId="q34" label={<M>q_(3-4)</M>} fullWidth />,
	<QuantityInput fieldId="wt34" label={<M>w_(t,3-4)</M>} fullWidth />,
], [
	<QuantityInput fieldId="q41" label={<M>q_(4-1)</M>} fullWidth />,
	<QuantityInput fieldId="wt41" label={<M>w_(t,4-1)</M>} fullWidth />,
]] as const
function Problem({ solution: { p1, v1, T1, p2, v2, T2, p3, v3, T3, p4, v4, T4 } }: Content['Problem']) {
	return <>
		<Par>Een hoeveelheid lucht in een geïmproviseerde warmtepomp doorloopt continu een Braytoncyclus in negatieve richting. De stappen hierbij zijn:</Par>
		<List>
			<List.Item>{'Stap 1-2: een isentrope compressie.'}</List.Item>
			<List.Item>{'Stap 2-3: een isobare koeling.'}</List.Item>
			<List.Item>{'Stap 3-4: een isentrope expansie.'}</List.Item>
			<List.Item>{'Stap 4-1: een isobare verwarming.'}</List.Item>
		</List>
		<Par>Op elk van de punten 1, 2, 3 en 4 heeft het gas de volgende eigenschappen.</Par>
		<Table colHeads={['Druk', 'Specifiek volume', 'Temperatuur']} rowHeads={['Punt 1', 'Punt 2', 'Punt 3', 'Punt 4']} fields={[[<M>{p1.setUnit('bar')}</M>, <M>{v1}</M>, <M>{T1}</M>], [<M>{p2.setUnit('bar')}</M>, <M>{v2}</M>, <M>{T2}</M>], [<M>{p3.setUnit('bar')}</M>, <M>{v3}</M>, <M>{T3}</M>], [<M>{p4.setUnit('bar')}</M>, <M>{v4}</M>, <M>{T4}</M>]]} style={{ minWidth: '500px', maxWidth: '540px' }} />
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
			<Par>Bereken eerst de gevraagde waarden voor de <strong>isentrope</strong> stap 1-2.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q12" prefix={<M>q_(1-2) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt12" prefix={<M>w_(t,1-2) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, cp, q12, wt12 } }: Content['Solution']) {
		return <Par>Bij een isentroop proces geldt <M>q_(1-2) = {q12}.</M> De technische arbeid volgt vervolgens uit
			<BM>w_(t,1-2) = -\Delta h = -c_p \left(T_2 - T_1\right) = -{cp.value} \cdot \left({T2.value} - {T1.value}\right) = {wt12}.</BM>
			Dit is negatief: we moeten zelf arbeid in het gas stoppen. Hiermee is de eerste stap doorgerekend.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken de gevraagde waarden voor de <strong>isobare</strong> stap 2-3.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q23" prefix={<M>q_(2-3) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt23" prefix={<M>w_(t,2-3) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T2, T3, cp, q23, wt23 } }: Content['Solution']) {
		return <Par>Bij een isobaar proces is de warmte te vinden als
			<BM>q_(2-3) = c_p \left(T_3 - T_2\right) = {cp.value} \cdot \left({T3.value} - {T2.value}\right) = {q23}.</BM>
			Dit is negatief: we koelen het gas af. De technische arbeid bij een isobaar proces is altijd <M>w_(t,2-3) = {wt23}.</M> Zo is ook de tweede stap bekend.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken de gevraagde waarden voor de <strong>isentrope</strong> stap 3-4.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q34" prefix={<M>q_(3-4) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt34" prefix={<M>w_(t,3-4) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T3, T4, cp, q34, wt34 } }: Content['Solution']) {
		return <Par>Bij een isentroop proces geldt nog steeds <M>q_(3-4) = {q34}.</M> De technische arbeid volgt alweer uit
			<BM>w_(t,3-4) = -\Delta h = -c_p \left(T_4 - T_3\right) = -{cp.value} \cdot \left({T4.value} - {T3.value}\right) = {wt34}.</BM>
			Dit is positief: het gas levert arbeid. Hiermee is de eerste stap doorgerekend.</Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken de gevraagde waarden voor de <strong>isobare</strong> stap 4-1.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q41" prefix={<M>Q_(4-1) =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt41" prefix={<M>W_(4-1) =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T4, cp, q12, wt12, q23, wt23, q34, wt34, q41, wt41, qn, wn } }: Content['Solution']) {
		return <>
			<Par>Net als bij stap 2-3 geldt hier
				<BM>q_(4-1) = c_p \left(T_1 - T_4\right) = {cp.value} \cdot \left({T1.value} - {T4.value}\right) = {q41}.</BM>
				Dit is positief: het gas wordt opgewarmd. De technische arbeid bij een isobaar proces is <M>w_(t,4-1) = {wt41}.</M> Daarmee is alles doorgerekend.</Par>
			<Par>Als controle kunnen we nog kijken of de energiebalans klopt. De totaal netto toegevoerde warmte is <BM>q_(netto) = q_(1-2) + q_(2-3) + q_(3-4) + q_(4-1) = {q12.value} {q23.value.texWithSign} {q34.value.texWithSign} {q41.value.texWithSign} = {qn}.</BM> Dit moet gelijk zijn aan de totaal netto geleverde arbeid, welke gelijk is aan <BM>w_(netto) = w_(t,1-2) + w_(t,2-3) + w_(t,3-4) + w_(t,4-1) = {wt12.value} {wt23.value.texWithSign} {wt34.value.texWithSign} {wt41.value.texWithSign} = {wn}.</BM> We zien dat dit inderdaad gelijk aan elkaar is, dus we hebben geen rekenfout gemaakt. Ook zien we dat het een negatief kringproces betreft, wat overeenkomt met de vraagstelling.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
