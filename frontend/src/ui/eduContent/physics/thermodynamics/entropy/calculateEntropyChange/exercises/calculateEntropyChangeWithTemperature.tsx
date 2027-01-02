import { celsiusToKelvinOffset as TConversion } from '@step-wise/physics-data'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateEntropyChange.exercises.calculateEntropyChangeWithTemperature
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, medium, T1o, T2o, mo } }: Content['Problem']) {
	return <>
		<Par>We voeren een {type === 0 ? 'isobaar' : type === 1 ? 'isochoor' : 'isentroop'} proces uit met <M>{mo}</M> {Dutch[medium]}. De temperatuur daalt bij dit proces van <M>{T1o}</M> naar <M>{T2o}.</M> Wat is de entropieverandering tijdens dit proces?</Par>
		<StepInputArea>
			<QuantityInput fieldId="dS" prefix={<M>\Delta S=</M>} label="Entropieverandering" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Zet de temperaturen in eenheden waarmee we mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="T1" prefix={<M>T_1=</M>} label="Begintemperatuur" />
					<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Eindtemperatuur" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2 } }: Content['Solution']) {
		return <Par>We moeten temperaturen gebruiken in Kelvin. Het omzetten gaat via
			<BMList>
				<BMPart>T_1 = {T1.value} + {TConversion.value} = {T1.simplify()},</BMPart>
				<BMPart>T_2 = {T1.value} + {TConversion.value} = {T2.simplify()}.</BMPart>
			</BMList>
		</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Vind de soortelijke warmte die bij dit proces hoort.</Par>
			<StepInputArea>
				<QuantityInput fieldId="c" prefix={<M>c =</M>} label="Soortelijke warmte" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, medium, c } }: Content['Solution']) {
		if (type === 0)
			return <Par>Bij een isobaar proces geldt <M>c = c_p.</M> Verder geldt voor {Dutch[medium]} dat <M>c_p = {c}.</M></Par>
		if (type === 1)
			return <Par>Bij een isochoor proces geldt <M>c = c_v.</M> Verder geldt voor {Dutch[medium]} dat <M>c_v = {c}.</M></Par>
		return <Par>Bij een isentroop proces is er geen warmte-uitwisseling. Dus geldt altijd <M>c=0.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken met behulp van deze waarde van <M>c</M> de verandering in entropie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dS" prefix={<M>\Delta S =</M>} label="Entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, m, c, T1, T2, dS } }: Content['Solution']) {
		if (type === 2)
			return <Par>De entropieverandering volgt direct uit de formule <BM>\Delta S = m c \ln\left(\frac(T_2)(T_1)\right) = {m.value} \cdot {c.value} \cdot \ln\left(\frac{T2.value}{T1.value}\right) = {dS}.</BM> Dit is logisch: bij een isentroop proces is er geen warmte-uitwisseling, waardoor dan altijd <M>Q = 0</M> geldt, en hiermee dus ook <M>\Delta S = 0.</M></Par>
		return <>
			<Par>De entropieverandering volgt direct uit de formule <BM>\Delta S = m c \ln\left(\frac(T_2)(T_1)\right) = {m.value} \cdot {c.value} \cdot \ln\left(\frac{T2.value}{T1.value}\right) = {dS}.</BM> Dit is negatief, wat logisch is: de temperatuur daalt en dus is het zeer waarschijnlijk dat er warmte afgevoerd wordt. Hiermee neemt de entropie dus af.</Par>
			<Par>Deze entropie-afname is overigens geen overtreding van de tweede hoofdwet. De warmte stroomt immers ergens naar toe, en daar zal de entropie ongetwijfeld meer toenemen. Het is dus niet zo dat de totale entropieverandering in het universum negatief is.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
