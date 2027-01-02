import { celsiusToKelvinOffset as TConversion } from '@step-wise/physics-data'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateEntropyChange.exercises.calculateEntropyChangeIsotherm
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { Qo, Two, Tco } }: Content['Problem']) {
	return <>
		<Par>In een fabriekshal staan twee grote drukvaten. Het warme vat heeft een temperatuur van <M>{Two}</M> en het koude vat zit op <M>{Tco}.</M> Vanwege dit temperatuursverschil stroomt er <M>{Qo}</M> aan warmte van het warme vat naar het koude. Bereken de totale entropieverandering vanwege deze warmtestroom. Je mag ervan uitgaan dat de vaten groot genoeg zijn dat de temperatuur ervan niet verandert.</Par>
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
					<QuantityInput fieldId="Tw" prefix={<M>T_w=</M>} label="Temperatuur warme vat" />
					<QuantityInput fieldId="Tc" prefix={<M>T_k=</M>} label="Temperatuur koude vat" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Tw, Tc } }: Content['Solution']) {
		return <Par>We moeten temperaturen gebruiken in Kelvin. Het omzetten gaat via
			<BMList>
				<BMPart>T_w = {Tw.value} + {TConversion.value} = {Tw.simplify()},</BMPart>
				<BMPart>T_k = {Tc.value} + {TConversion.value} = {Tc.simplify()}.</BMPart>
			</BMList>
		</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken de entropieverandering van het koude vat.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dSc" prefix={<M>\Delta S_k =</M>} label="Entropieverandering koude vat" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Qc, Tc, dSc } }: Content['Solution']) {
		return <>
			<Par>De ingaande warmtestroom voor het koude vat is <BM>Q_k = Q = {Qc}.</BM> De entropieverandering valt nu direct te berekenen via de definitie van entropie. Immers, de temperatuur is constant. Zo vinden we,
				<BM>\Delta S_k = \frac(Q_k)(T_k) = \frac{Qc.value}{Tc.value} = {dSc}.</BM>
				Omdat we de warmtestroom in <M>{Qc.unit}</M> hebben ingevoerd, is de eenheid van de entropieverandering ook <M>{dSc.unit}.</M></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken de entropieverandering van het warme vat.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dSw" prefix={<M>\Delta S_w =</M>} label="Entropieverandering warme vat" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Qw, Tw, dSw } }: Content['Solution']) {
		return <>
			<Par>De ingaande warmtestroom voor het warme vat is hier <BM>Q_w = -Q = {Qw}.</BM> Immers, de warmte stroomt uit dit vat, en dus is de warmtestroom voor dit vat negatief. De entropieverandering volgt nu wederom via
				<BM>\Delta S_w = \frac(Q_w)(T_w) = \frac{Qw.value}{Tw.value} = {dSw}.</BM>
			</Par>
		</>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken de totale entropieverandering.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dS" prefix={<M>\Delta S =</M>} label="Totale entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { dSc, dSw, dS } }: Content['Solution']) {
		return <>
			<Par>De totale entropieverandering is simpelweg de som van de entropietoenamen op alle plekken. Oftewel, <BM>\Delta S = \Delta S_k + \Delta S_w = {dSc.value} {dSw.value.texWithSign} = {dS}.</BM> Deze waarde is positief, wat volgens de tweede hoofdwet altijd het geval moet zijn.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
