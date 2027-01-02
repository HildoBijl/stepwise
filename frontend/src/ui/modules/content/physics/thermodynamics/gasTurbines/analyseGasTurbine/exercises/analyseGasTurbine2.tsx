import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.gasTurbines.analyseGasTurbine.exercises.analyseGasTurbine2
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, T1, p2, T2, T3, mdot } }: Content['Problem']) {
	return <>
		<Par>In een gasturbine doorloopt lucht een kringproces van Brayton. Aan het begin is de druk <M>{p1}</M> en de temperatuur <M>{T1}.</M> Een compressor comprimeert de lucht naar <M>{p2}</M> en <M>{T2}.</M> Hierna wordt de lucht isobaar verwarmd tot <M>{T3}.</M> Na een turbine, waarin arbeid door de lucht geleverd wordt, wordt de lucht weer isobaar gekoeld tot het beginpunt. (In de praktijk wordt de lucht uitgestoten en wordt nieuwe lucht aangezogen.)</Par>
		<Par>Voor deze gasturbine geldt verder dat de compressor en de turbine <em>niet</em> isentroop werken. Het isentropisch rendement is tot dusver nog onbekend, maar we nemen aan dat de compressor en de turbine <em>hetzelfde</em> isentropisch rendement hebben. Bereken het thermodynamisch rendement van de gasturbine. Bereken ook het geleverde (netto) asvermogen, gegeven dat de massastroom lucht <M>{mdot}</M> is.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} />
				<QuantityInput fieldId="P" prefix={<M>P =</M>} label="Asvermogen" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Neem eerst aan dat de compressor en de turbine <em>wel</em> isentroop werken. Maak een overzicht van de gaseigenschappen in elk punt.</Par>
			<StepInputArea>
				<InputTable
					colHeads={['Druk', 'Temperatuur']}
					rowHeads={['Punt 1', 'Punt 2\'', 'Punt 3', 'Punt 4\'']}
					fields={[[
						<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
						<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
					], [
						<QuantityInput fieldId="p2" label={<M>p_(2')</M>} fullWidth />,
						<QuantityInput fieldId="T2p" label={<M>T_(2')</M>} fullWidth />,
					], [
						<QuantityInput fieldId="p3" label={<M>p_3</M>} fullWidth />,
						<QuantityInput fieldId="T3" label={<M>T_3</M>} fullWidth />,
					], [
						<QuantityInput fieldId="p4" label={<M>p_(4')</M>} fullWidth />,
						<QuantityInput fieldId="T4p" label={<M>T_(4')</M>} fullWidth />,
					]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p1, T1, p2, T2p, p3, T3, p4, T4p } }: Content['Solution']) {
		return <>
			<Par>In punt 1 is al bekend dat <M>p_1 = {p1}</M> en <M>T_1 = {T1}.</M> We bereiken het fictieve punt <M>2'</M> via isentrope compressie. Met <M>p_(2') = p_2 = {p2}</M> vinden we
				<BM>T_(2') = T_1 \left(\frac(p_(2'))(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \cdot \left(\frac{p2.value}{p1.value}\right)^(\frac({k}-1)({k})) = {T2p}.</BM>
				Voor punt 3 is gegeven dat <M>T_3 = {T3}</M> en omdat stap 2-3 isobaar is geldt ook <M>p_3 = p_2 = {p3}.</M> Stap 4-1 is ook isobaar, waardoor <M>p_(4') = p_4 = p_1 = {p4}.</M> We vinden <M>T_(4')</M> wederom via Poisson's wet als
				<BM>T_(4') = T_3 \left(\frac(p_(4'))(p_3)\right)^(\frac(n-1)(n)) = {T3.value} \cdot \left(\frac{p4.value}{p3.value}\right)^(\frac({k}-1)({k})) = {T4p}.</BM>
				Hiermee is overal de druk en de temperatuur bekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken het isentropisch rendement van de compressor.</Par>
			<StepInputArea>
				<QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T2p, etai } }: Content['Solution']) {
		return <Par>Bij de compressor heb je vanwege frictie in werkelijkheid meer arbeid nodig dan in de perfecte (isentrope) situatie. Dit isentropisch rendement is dus
			<BM>\eta_(i_c) = \frac(w_(t_i))(w_t) = \frac(c_p \left(T_(2') - T_1\right))(c_p \left(T_2 - T_1\right)) = \frac(T_(2') - T_1)(T_2 - T_1) = \frac({T2p.value} - {T1.value})({T2.value} - {T1.value}) = {etai}.</BM>
			Een isentropisch rendement van <M>{etai.setUnit('%')}</M> klinkt aannemelijk.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Er is gegeven dat de compressor en de turbine hetzelfde isentropisch rendement hebben. Gebruik dit om de temperatuur bij de uitgang van de turbine te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T4" prefix={<M>T_4 =</M>} label="Temperatuur na turbine" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T3, T4, T4p, etai } }: Content['Solution']) {
		return <Par>Bij de turbine is de formule voor het isentropisch rendement andersom ten opzichte van de compressor: je hebt nu vanwege frictie in werkelijkheid juist minder geleverde arbeid dan in de perfecte (isentrope) situatie. Hier is het isentropisch rendement dus
			<BM>\eta_(i_t) = \frac(w_t)(w_(t_i)) = \frac(c_p \left(T_4 - T_3\right))(c_p \left(T_(4') - T_3\right)) = \frac(T_4 - T_3)(T_(4') - T_3).</BM>
			De oplossing voor <M>T_4</M> is
			<BM>T_4 = T_3 - \eta_(i_t) \left(T_3 - T_(4')\right) = {T3.value} - {etai.value} \cdot \left({T3.value} - {T4p.value}\right) = {T4}.</BM>
			Hiermee zijn alle werkelijke temperaturen in de cyclus bekend.</Par>
	},
}

// Step 4.
const step4 = {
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
	Solution({ solution: { cp, T1, T2, T3, T4, q12, wt12, q23, wt23, q34, wt34, q41, wt41, wn } }: Content['Solution']) {
		return <>
			<Par>Bij de compressor (stap 1-2) wordt geen warmte toegevoerd waardoor <M>q_(1-2) = {q12}.</M> Vervolgens geldt vanuit de eerste hoofdwet
				<BM>w_(t,1-2) = -\Delta h = -c_p \left(T_2 - T_1\right) = -{cp.value} \cdot \left({T2.value} - {T1.value}\right) = {wt12}.</BM>
				Bij de isobare stap 2-3 geldt <M>w_(t,2-3) = {wt23}</M> en
				<BM>q_(2-3) = c_p \left(T_3 - T_2\right) = {cp.value} \cdot \left({T3.value} - {T2.value}\right) = {q23}.</BM>
				Bij de turbine (stap 3-4) wordt geen warmte toegevoerd waardoor <M>q_(3-4) = {q34}.</M> Vervolgens geldt vanuit de eerste hoofdwet
				<BM>w_(t,3-4) = -\Delta h = -c_p \left(T_4 - T_3\right) = -{cp.value} \cdot \left({T4.value} - {T3.value}\right) = {wt34}.</BM>
				Bij de isobare stap 4-1 geldt <M>w_(t,4-1) = {wt41}</M> en
				<BM>q_(4-1) = c_p \left(T_1 - T_4\right) = {cp.value} \cdot \left({T1.value} - {T4.value}\right) = {q41}.</BM>
				Zo zijn alle energiestromen bekend.</Par>
			<Par>Als check controleren we de energiebalans. Zo vinden we
				<BMList>
					<BMPart>q_(netto) = q_(1-2) + q_(2-3) + q_(3-4) + q_(4-1) = {q12.value} {q23.value.texWithSign} {q34.value.texWithSign} {q41.value.texWithSign} = {wn},</BMPart>
					<BMPart>w_(netto) = w_(t,1-2) + w_(t,2-3) + w_(t,3-4) + w_(t,4-1) = {wt12.value} {wt23.value.texWithSign} {wt34.value.texWithSign} {wt41.value.texWithSign} = {wn}.</BMPart>
				</BMList>
				Deze waarden zijn gelijk aan elkaar, dus we hebben geen rekenfout gemaakt.</Par>
		</>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bereken, gebaseerd op de energiestromen, het rendement van de gasturbine. Bereken ook via de gegeven massastroom het asvermogen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} /></Substep>
					<Substep substep={2}><QuantityInput fieldId="P" prefix={<M>P =</M>} label="Asvermogen" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { P, wn, qin, eta, mdot } }: Content['Solution']) {
		return <Par>Er wordt alleen bij stap 2-3 warmte toegevoerd. De toegevoerde warmte is dus <M>q_(toe) = q_(2-3) = {qin}.</M> De netto arbeid is al bekend als <M>w_(netto) = {wn}.</M> Hiermee volgt het rendement als
			<BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(w_(netto))(q_(toe)) = \frac{wn.value}{qin.value} = {eta}.</BM>
			Dit komt neer op <M>{eta.setUnit('%')}</M> wat redelijk normaal is voor een gasturbine. We vinden het asvermogen via
			<BM>P = \dot(m) w_(netto) = {mdot.value} \cdot {wn.value} = {P}.</BM>
			Een vermogen van <M>{P.setUnit('MW')}</M> geeft aan dat het een best grote installatie is.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
})
