import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.analyseOpenCycle.exercises.analyseOpenCyclespsp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1o, T1o, p2o, T3o, Po } }: Content['Problem']) {
	return <>
		<Par>We bekijken een gasturbine-installatie. Hierin doorloopt lucht continu een Braytoncyclus: isentrope compressie, isobare verwarming, isentrope expansie en isobare koeling. Het koelen gebeurt door de warme lucht uit te stoten en nieuwe lucht aan te zuigen, maar dat is hier niet relevant.</Par>
		<Par>Bij aanvang (punt 1) heeft de lucht een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> Na de compressie is de druk <M>{p2o}</M> en na de verwarming is de temperatuur <M>{T3o}.</M> Bereken het rendement van deze gasturbine. Bereken ook de massastroom lucht <M>\dot(m)</M>, gegeven dat het geleverde (netto) asvermogen <M>{Po}</M> is.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
				<QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massadebiet" />
			</InputGroup>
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
					colHeads={['Druk', 'Specifiek volume', 'Temperatuur']}
					rowHeads={['Punt 1', 'Punt 2', 'Punt 3', 'Punt 4']}
					fields={[[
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
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, k, p1, v1, T1, p2, v2, T2, p3, v3, T3, p4, v4, T4 } }: Content['Solution']) {
		return <>
			<Par>In punt 1 is al bekend dat <M>p_1 = {p1}</M> en <M>T_1 = {T1}.</M> Voor punt 2 weten we <M>p_2 = {p2}.</M> We vinden <M>T_2</M> via Poisson's wet als
				<BM>T_2 = T_1 \left(\frac(p_2)(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \cdot \left(\frac{p2.value}{p1.value}\right)^(\frac({k}-1)({k})) = {T2}.</BM>
				Voor punt 3 is gegeven dat <M>T_3 = {T3}</M> en omdat stap 2-3 isobaar is geldt ook <M>p_3 = p_2 = {p3}.</M> Stap 4-1 is ook isobaar, waardoor <M>p_4 = p_1 = {p4}.</M> We vinden <M>T_4</M> wederom via Poisson's wet als
				<BM>T_4 = T_3 \left(\frac(p_4)(p_3)\right)^(\frac(n-1)(n)) = {T3.value} \cdot \left(\frac{p4.value}{p3.value}\right)^(\frac({k}-1)({k})) = {T4}.</BM>
				Hiermee is overal de druk en de temperatuur bekend. Het specifieke volume volgt via de gaswet als
				<BMList>
					<BMPart>v_1 = \frac(R_sT_1)(p_1) = \frac({Rs.value} \cdot {T1.value})({p1.value}) = {v1},</BMPart>
					<BMPart>v_2 = \frac(R_sT_2)(p_2) = \frac({Rs.value} \cdot {T2.value})({p2.value}) = {v2},</BMPart>
					<BMPart>v_3 = \frac(R_sT_3)(p_3) = \frac({Rs.value} \cdot {T3.value})({p3.value}) = {v3},</BMPart>
					<BMPart>v_4 = \frac(R_sT_4)(p_4) = \frac({Rs.value} \cdot {T4.value})({p4.value}) = {v4}.</BMPart>
				</BMList>
				Daarmee zijn alle eigenschappen bekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Maak een overzicht van de toegevoerde specifieke warmte en de geleverde technische arbeid in elk proces.</Par>
			<StepInputArea>
				<InputTable
					colHeads={[<span>Specifieke warmte <M>q</M></span>, <span>Technische arbeid <M>w_t</M></span>]}
					rowHeads={['Stap 1-2', 'Stap 2-3', 'Stap 3-4', 'Stap 4-1']}
					fields={[[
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
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cp, T1, T2, T3, T4, q12, wt12, q23, wt23, q34, wt34, q41, wt41, qn, wn } }: Content['Solution']) {
		return <>
			<Par>Bij de isentrope stap 1-2 geldt <M>q_(1-2) = {q12}</M> en
				<BM>w_(t,1-2) = -\Delta h = -c_p \left(T_2 - T_1\right) = -{cp.value} \cdot \left({T2.value} - {T1.value}\right) = {wt12}.</BM>
				Bij de isobare stap 2-3 geldt <M>w_(t,2-3) = {wt23}</M> en
				<BM>q_(2-3) = c_p \left(T_3 - T_2\right) = {cp.value} \cdot \left({T3.value} - {T2.value}\right) = {q23}.</BM>
				Bij de isentrope stap 3-4 geldt <M>q_(3-4) = {q34}</M> en
				<BM>w_(t,3-4) = -\Delta h = -c_p \left(T_4 - T_3\right) = -{cp.value} \cdot \left({T4.value} - {T3.value}\right) = {wt34}.</BM>
				Bij de isobare stap 4-1 geldt <M>w_(t,4-1) = {wt41}</M> en
				<BM>q_(4-1) = c_p \left(T_1 - T_4\right) = {cp.value} \cdot \left({T1.value} - {T4.value}\right) = {q41}.</BM>
				Zo zijn alle energiestromen bekend.</Par>
			<Par>Als check controleren we de energiebalans. Zo vinden we
				<BMList>
					<BMPart>q_(netto) = q_(1-2) + q_(2-3) + q_(3-4) + q_(4-1) = {q12.value} {q23.value.texWithSign} {q34.value.texWithSign} {q41.value.texWithSign} = {qn},</BMPart>
					<BMPart>w_(netto) = w_(t,1-2) + w_(t,2-3) + w_(t,3-4) + w_(t,4-1) = {wt12.value} {wt23.value.texWithSign} {wt34.value.texWithSign} {wt41.value.texWithSign} = {wn}.</BMPart>
				</BMList>
				Deze waarden zijn gelijk aan elkaar, dus hebben we geen rekenfout gemaakt.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken, gebaseerd op de energiestromen, het rendement van de gasturbine. Bereken ook via het gegeven asvermogen de gebruikte massastroom.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} /></Substep>
					<Substep substep={2}><QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massadebiet" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Po, P, wn, qin, eta, mdot } }: Content['Solution']) {
		return <Par>Er wordt alleen bij stap 2-3 warmte toegevoerd. De toegevoerde warmte is dus <M>q_(toe) = q_(2-3) = {qin}.</M> De netto arbeid is al bekend als <M>w_(netto) = {wn}.</M> Hiermee volgt het rendement als
			<BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(w_(netto))(q_(toe)) = \frac{wn.value}{qin.value} = {eta}.</BM>
			We vinden de massastroom via de vergelijking <M>P = \dot(m) w_(netto).</M> Het resultaat is
			<BM>\dot(m) = \frac(P)(w_(netto)) = \frac{P.value}{wn.value} = {mdot}.</BM>
			Dit is een best grote hoeveelheid, maar een gasturbine van <M>{Po}</M> is dan ook een flinke installatie.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
