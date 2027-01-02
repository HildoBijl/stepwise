import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateWithInternalEnergy.exercises.calculateWithInternalEnergyTire
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { T1, p2, V2, T2 } }: Content['Problem']) {
	return <>
		<Par>Een bij aanvang lege fietsband wordt opgepompt met lucht. De ingaande lucht heeft de omgevingstemperatuur, <M>{T1}.</M> Na afloop heeft de lucht in de fietsband een druk van <M>{p2}</M>, een volume van <M>{V2}</M> en een temperatuur van <M>{T2}.</M> Wat is de toename <M>\Delta U</M> in inwendige energie van de lucht die in de fietsband is gepompt?</Par>
		<StepInputArea>
			<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken eerst via de gaswet de massa van de lucht die na afloop in de fietsband zit.</Par>
			<StepInputArea>
				<QuantityInput fieldId="m" prefix={<M>m=</M>} label="Massa" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, p2s, V2s, T2s, m } }: Content['Solution']) {
		return <Par>
			Na het oppompen van de band heeft de lucht in de band een druk <M>p_2 = {p2s},</M> een volume <M>V_2 = {V2s}</M> en een temperatuur <M>T_2 = {T2s}.</M> De gaswet zegt nu dat de massa van deze lucht gelijk is aan
			<BM>m = \frac(p_2V_2)(R_sT_2) = \frac({p2s.value} \cdot {V2s.value})({Rs.value} \cdot {T2s.value}) = {m}.</BM>
			Dit is niet een erg hoge massa, wat logisch is: lucht weegt ook niet zoveel.
		</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Zoek de soortelijke warmte bij constant volume <M>c_v</M> op voor lucht.</Par>
			<StepInputArea>
				<QuantityInput fieldId="cv" prefix={<M>c_v =</M>} label={<span><M>c_v</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cv } }: Content['Solution']) {
		return <>
			<Par>Voor lucht geldt <M>c_v = {cv}.</M></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de temperatuurstoename <M>\Delta T</M> hoeveel de inwendige energie van de lucht is toegenomen bij het oppompen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cv, T1s, T2s, m, dU } }: Content['Solution']) {
		return <Par>
			De formule die we hierbij kunnen gebruiken is
			<BM>\Delta U = mc_v \Delta T.</BM>
			Getallen invullen geeft
			<BM>\Delta U = mc_v \left(T_2 - T_1\right) = {m.value} \cdot {cv.value} \cdot \left({T2s.value} - {T1s.value}\right) = {dU}.</BM>
			Het was niet handig om dit te berekenen via <M>Q</M> en <M>W.</M> Immers weten we de exacte beginsituatie van de lucht niet; alleen de temperatuur. Maar omdat voor ideale gassen de inwendige energie direct gelinkt is aan de temperatuur konden we dit toch zo berekenen.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
