import { Quantity } from '@step-wise/physics-core'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateMissedWork.exercises.calculateMissedWorkIsotherm
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { Qo, Two, Tco } }: Content['Problem']) {
	return <>
		<Par>In een fabriekshal staan twee grote drukvaten. Het warme vat heeft een temperatuur van <M>{Two}</M> en het koude vat zit op <M>{Tco}.</M> Vanwege dit temperatuursverschil stroomt er <M>{Qo}</M> aan warmte van het warme vat naar het koude. Deze warmtestroom wordt nu niet gebruikt om arbeid te genereren. Bereken hoeveel arbeid hiermee in theorie gemist wordt. Je mag ervan uitgaan dat de vaten groot genoeg zijn dat de temperatuur ervan niet verandert.</Par>
		<StepInputArea>
			<QuantityInput fieldId="Wm" prefix={<M>W_m=</M>} label="Gemiste arbeid" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de totale entropieverandering die plaatsvindt vanwege deze warmtestroom.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dS" prefix={<M>\Delta S =</M>} label="Totale entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Tw, Tc, Qw, Qc, dSw, dSc, dS } }: Content['Solution']) {
		return <>
			<Par>Als eerste zetten we de temperaturen in Kelvin, volgens <M>T_w = {Tw}</M> en <M>T_k = {Tc}.</M> Hiermee berekenen we de entropieveranderingen van elk vat. Deze zijn
				<BMList>
					<BMPart>\Delta S_w = \frac(Q_w)(T_w) = \frac{Qw.value}{Tw.value} = {dSw},</BMPart>
					<BMPart>\Delta S_k = \frac(Q_k)(T_k) = \frac{Qc.value}{Tc.value} = {dSc}.</BMPart>
				</BMList>
				Merk op dat we een uitgaande warmtestroom negatief rekenen. De totale entropieverandering is hiermee
				<BM>\Delta S = \Delta S_w + \Delta S_k = {dSw.value} {dSc.value.texWithSign} = {dS}.</BM>
				Dit is positief, zoals de tweede hoofdwet vereist.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Gebruik de entropieverandering om de gemiste arbeid te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="Wm" prefix={<M>W_m =</M>} label="Gemiste arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Q, Tc, Tw, dS, Wm } }: Content['Solution']) {
		const eta = new Quantity('1.000000000000').subtract(Tc.divide(Tw))
		return <>
			<Par>De koudste temperatuur waar in dit probleem warmte geloosd kan worden is <M>T_k = {Tc}.</M> Via de standaard formule voor gemiste arbeid vinden we zo <BM>W_m = T_k \Delta S = {Tc.value} \cdot {dS.value} = {Wm}.</BM></Par>
			<SubHead>Alternatieve oplossing</SubHead>
			<Par>We hadden dit probleem ook anders op kunnen lossen. De meeste arbeid die we kunnen krijgen, in een proces met maximum temperatuur <M>T_w</M> en minimum temperatuur <M>T_k</M>, volgt vanuit een Carnot-proces. Dit proces heeft een rendement van <BM>\eta_C = 1 - \frac(T_k)(T_w) = 1 - \frac{Tc.value}{Tw.value} = {eta}.</BM> De totale geleverde warmte vanuit het warme vat is <M>Q_(toe) = {Q}.</M> Hiermee had een Carnot-proces dus een arbeid kunnen genereren van <BM>W = \eta_C Q_(toe) = {eta.value} \cdot {Q.value} = {Wm}.</BM> Dit komt op hetzelfde uit, zoals verwacht.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
