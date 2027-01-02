import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.gasTurbines.analyseGasTurbine.exercises.analyseGasTurbine3
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, T1, p2, q23, etaio, mdot } }: Content['Problem']) {
	return <>
		<Par>In een gasturbine doorloopt lucht een kringproces van Brayton. Aan het begin is de druk <M>{p1}</M> en de temperatuur <M>{T1}.</M> Een compressor comprimeert de lucht naar <M>{p2}.</M> Hierna wordt de lucht isobaar verwarmd, waarbij er <M>{q23}</M> aan warmte wordt toegevoerd. Na een turbine, waarin arbeid door de lucht geleverd wordt, wordt de lucht weer isobaar gekoeld tot het beginpunt. (In de praktijk wordt de lucht uitgestoten en wordt nieuwe lucht aangezogen.)</Par>
		<Par>Voor deze gasturbine geldt verder dat de compressor en de turbine <em>niet</em> isentroop werken: ze hebben elk een isentropisch rendement van <M>{etaio}.</M> Bereken het thermodynamisch rendement van de gasturbine. Bereken ook het geleverde (netto) asvermogen, gegeven dat de massastroom lucht <M>{mdot}</M> is.</Par>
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
			<Par>Neem eerst aan dat de compressor <em>wel</em> isentroop werkt. Vind de temperatuur aan de uitgang van deze fictieve compressor.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2p" prefix={<M>T_(2') =</M>} label="Temperatuur na isentrope compressie" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p1, T1, p2, T2p } }: Content['Solution']) {
		return <>
			<Par>In punt 1 is al bekend dat <M>p_1 = {p1}</M> en <M>T_1 = {T1}.</M> We bereiken het fictieve punt <M>2'</M> via isentrope compressie. Met <M>p_(2') = p_2 = {p2}</M> vinden we via Poisson's wet
				<BM>T_(2') = T_1 \left(\frac(p_(2'))(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \cdot \left(\frac{p2.value}{p1.value}\right)^(\frac({k}-1)({k})) = {T2p}.</BM></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via het isentropisch rendement de werkelijke temperatuur na de compressor.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2" prefix={<M>T_2 =</M>} label="Temperatuur na compressor" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T2p, etai } }: Content['Solution']) {
		return <Par>Bij de compressor heb je vanwege frictie in werkelijkheid meer arbeid nodig dan in de perfecte (isentrope) situatie. Dit isentropisch rendement is dus
			<BM>\eta_(i_c) = \frac(w_(t_i))(w_t) = \frac(c_p \left(T_(2') - T_1\right))(c_p \left(T_2 - T_1\right)) = \frac(T_(2') - T_1)(T_2 - T_1).</BM>
			De oplossing voor <M>T_2</M> volgt als
			<BM>T_2 = T_1 + \frac(T_(2') - T_1)(\eta_(i_c)) = {T1.value} + \frac({T2p.value} - {T1.value})({etai.value}) = {T2}.</BM></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de toegevoerde warmte de temperatuur na de verbrandingskamer.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T3" prefix={<M>T_3 =</M>} label="Temperatuur na verwarming" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cp, T2, q23, T3 } }: Content['Solution']) {
		return <Par>In de verbrandingskamer wordt de lucht isobaar verwarmd. De toegevoerde warmte is dus <BM>q_(2-3) = c_p \left(T_3 - T_2\right).</BM> Dit oplossen voor <M>T_3</M> geeft <BM>T_3 = T_2 + \frac(q_(2-3))(c_p) = {T2.value} + \frac{q23.value}{cp.value} = {T3}.</BM></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Neem aan dat de turbine <em>wel</em> isentroop werkt. Vind de temperatuur aan de uitgang van deze fictieve turbine.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T4p" prefix={<M>T_(4') =</M>} label="Temperatuur na isentrope expansie" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p3, T3, p4, T4p } }: Content['Solution']) {
		return <Par>Omdat stap 2-3 isobaar is geldt <M>p_3 = p_2 = {p3}.</M> Net zo geldt voor stap 4-1 dat <M>p_(4') = p_4 = p_1 = {p4}.</M> We kunnen <M>T_(4')</M> nu vinden via Poisson's wet. Het resultaat is
			<BM>T_(4') = T_3 \left(\frac(p_(4'))(p_3)\right)^(\frac(n-1)(n)) = {T3.value} \cdot \left(\frac{p4.value}{p3.value}\right)^(\frac({k}-1)({k})) = {T4p}.</BM></Par>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bereken via het isentropisch rendement de werkelijke temperatuur na de turbine.</Par>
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

// Step 6.
const step6 = {
	Problem() {
		return <>
			<Par>Bereken de netto specifieke arbeid die is toegevoerd bij dit kringproces.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wn" prefix={<M>w_(netto) =</M>} label="Netto specifieke arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cp, T1, T2, T3, T4, wt12, wt23, wt34, wt41, wn } }: Content['Solution']) {
		return <Par>
			De verwarming en afkoeling zijn isobare processen, waardoor daar geen technische arbeid is. Dus <M>w_(t,2-3) = w_(t,4-1) = {wt23}.</M> Bij de compressor is de specifieke technische arbeid, vanuit de eerste hoofdwet,
			<BM>w_(t,1-2) = -\Delta h = -c_p \left(T_2 - T_1\right) = -{cp.value} \cdot \left({T2.value} - {T1.value}\right) = {wt12}.</BM>
			Net zo is bij de turbine de specifieke technische arbeid
			<BM>w_(t,3-4) = -\Delta h = -c_p \left(T_4 - T_3\right) = -{cp.value} \cdot \left({T4.value} - {T3.value}\right) = {wt34}.</BM>
			De totale (netto) specifieke technische arbeid is dus
			<BM>w_(netto) = w_(t,1-2) + w_(t,2-3) + w_(t,3-4) + w_(t,4-1) = {wt12.value} {wt23.value.texWithSign} {wt34.value.texWithSign} {wt41.value.texWithSign} = {wn}.</BM>
		</Par>
	},
}

// Step 7.
const step7 = {
	Problem() {
		return <>
			<Par>Bereken, gebaseerd op de energiestromen, het rendement van de gasturbine. Bereken ook via het gegeven asvermogen de gebruikte massastroom.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} /></Substep>
					<Substep substep={2}><QuantityInput fieldId="P" prefix={<M>P =</M>} label="Asvermogen" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { P, wn, qin, eta, mdot } }: Content['Solution']) {
		return <Par>Er wordt alleen bij stap 2-3 warmte toegevoerd. De toegevoerde warmte is dus al gegeven als <M>q_(toe) = q_(2-3) = {qin}.</M> Hiermee volgt het rendement als
			<BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(w_(netto))(q_(toe)) = \frac{wn.value}{qin.value} = {eta}.</BM>
			Dit komt neer op <M>{eta.setUnit('%')}</M> wat redelijk normaal is voor een gasturbine. We vinden het asvermogen via
			<BM>P = \dot(m) w_(netto) = {mdot.value} \cdot {wn.value} = {P}.</BM>
			Een vermogen van <M>{P.setUnit('MW')}</M> geeft aan dat het een best grote installatie is.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5, step6, step7],
})
