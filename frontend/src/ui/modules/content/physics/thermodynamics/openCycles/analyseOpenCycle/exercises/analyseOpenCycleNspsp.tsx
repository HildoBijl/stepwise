import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.analyseOpenCycle.exercises.analyseOpenCycleNspsp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1o, T1o, p2o, T4o, mdoto } }: Content['Problem']) {
	return <>
		<Par>Een hoeveelheid lucht in een geïmproviseerde warmtepomp doorloopt continu een Braytoncyclus in negatieve richting. Bij aanvang (punt 1) heeft de lucht een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> Na een isentrope compressie is de druk <M>{p2o}.</M> Vervolgens wordt de lucht isobaar afgekoeld. Dit is de stap waarbij warmte afgestaan wordt. De volgende stap is een isentrope expansie tot <M>{T4o}.</M> Hierbij wordt ook arbeid teruggewonnen. Ten slotte wordt de lucht weer isobaar verwarmd tot de begintoestand. (In werkelijkheid wordt de lucht uitgestoten en wordt nieuwe lucht aangezogen, maar dat is hier niet relevant.)</Par>
		<Par>Bepaal voor dit proces de koudefactor en de warmtefactor. Bepaal ook het verwarmingsvermogen <M>P_(warm)</M>, gegeven een massastroom lucht van <M>{mdoto}.</M></Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
				<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
				<QuantityInput fieldId="Ph" prefix={<M>P_(warm) =</M>} label="Verwarmingsvermogen" />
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
				Voor punt 4 is gegeven dat <M>T_4 = {T4}</M> en omdat stap 4-1 isobaar is geldt ook <M>p_4 = p_1 = {p4}.</M> Stap 2-3 is ook isobaar, waardoor <M>p_3 = p_2 = {p3}.</M> We vinden <M>T_3</M> wederom via Poisson's wet als
				<BM>T_3 = T_4 \left(\frac(p_3)(p_4)\right)^(\frac(n-1)(n)) = {T4.value} \cdot \left(\frac{p3.value}{p4.value}\right)^(\frac({k}-1)({k})) = {T3}.</BM>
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
			<Par>Bereken, gebaseerd op de energiestromen, de koudefactor en de warmtefactor. Bereken ook via de massastroom het geleverde verwarmingsvermogen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} /></Substep>
					<Substep substep={1}><QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} /></Substep>
					<Substep substep={2}><QuantityInput fieldId="Ph" prefix={<M>P_(warm) =</M>} label="Verwarmingsvermogen" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { mdot, wn, qin, qout, epsilon, COP, Ph } }: Content['Solution']) {
		return <>
			<Par>Er wordt alleen bij stap 4-1 warmte toegevoerd. De toegevoerde warmte is dus <M>q_(toe) = q_(4-1) = {qin}.</M> De netto arbeid is al bekend als <M>w_(netto) = {wn}.</M> Hiermee volgt de koudefactor als
				<BM>\varepsilon = \frac(\rm nuttig)(\rm invoer) = \frac(q_(toe))(w_(netto)) = \frac{qin.value}{wn.abs().value} = {epsilon}.</BM>
				Soortgelijk wordt alleen bij stap 2-3 warmte afgevoerd. De afgestane warmte is dus <M>q_(af) = q_(2-3) = {qout}.</M> Hiermee vinden we de warmtefactor als
				<BM>\varepsilon_w = \frac(\rm nuttig)(\rm invoer) = \frac(q_(af))(w_(netto)) = \frac{qout.value}{wn.abs().value} = {COP}.</BM>
				Of we hadden kunnen gebruiken dat de warmtefactor altijd één hoger is dan de koudefactor. Dat was hier sneller geweest. Bovenstaande factoren zijn overigens niet bepaald hoog. Het is immers ook geen heel efficiënt kringproces.</Par>
			<Par>Om het verwarmingsvermogen te vinden moeten we kijken naar hoeveel warmte wordt afgevoerd. Dit is <M>q_(af) = {qout}.</M> Vermenigvuldiging met de massastroom geeft
				<BM>P_(warm) = \dot(m) q_(af) = {mdot.value} \cdot {qout.value} = {Ph}.</BM>
				Dit is een redelijk bescheiden hoeveelheid, wat overeenkomt met de relatief kleine massastroom van het apparaat.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
