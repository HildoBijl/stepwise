import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.steam.rankineCycle.createRankineCycleOverview.exercises.createRankineCycleOverview
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { pc, pe, T2 } }: Content['Problem']) {
	return <>
		<Par>Een stoomturbine gebruikt een Rankine-cyclus. Hierbij wordt het water eerst met een pomp gecomprimeerd naar <M>{pe}</M> (punt 1). De bijbehorende pomparbeid mag worden verwaarloosd. Op deze druk wordt het water verwarmd, verdampt en oververhit tot <M>{T2}</M> (punt 2). Van hieruit gaat de stoom in de turbine. Via isentrope expansie wordt de druk teruggebracht tot <M>{pc}</M> (punt 3). Ten slotte wordt de stoom isobaar gecondenseerd tot water, tot de vloeistoflijn bereikt wordt (punt 4). Vanaf hier begint alles opnieuw. Vind voor deze ideale Rankine-cyclus de specifieke enthalpie van de stoom/het water in elk punt.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
				<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
				<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
				<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem({ solution: { pc } }: Content['Problem']) {
		return <>
			<Par>Het is het handigst om bij punt 4 te beginnen. Dit punt licht op de damplijn bij <M>{pc}.</M> Zoek de specifieke enthalpie op.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { pc, h4 } }: Content['Solution']) {
		return <>
			<Par>Op de damplijn bij een druk van <M>{pc}</M> geldt een specifieke enthalpie van <BM>h_4 = h_(x=0) = {h4}.</BM></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Beredeneer wat de specifieke enthalpie in punt 1 is, gegeven dat de pomparbeid verwaarloosd mag worden.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { pc, pe, h1 } }: Content['Solution']) {
		return <Par>De pomp comprimeert het water dan wel van <M>{pc}</M> naar <M>{pe},</M> maar de arbeid hierbij is erg klein. Als we deze arbeid verwaarlozen, dan zegt de eerste hoofdwet <M>\Delta h = q - w_t</M> dat de enthalpie ook niet verandert. Dus geldt <BM>h_1 = h_4 = {h1}.</BM></Par>
	},
}

// Step 3.
const step3 = {
	Problem({ solution: { pe, T2 } }: Content['Problem']) {
		return <>
			<Par>Zoek op wat de enthalpie en entropie van de stoom zijn in punt 2, bij <M>{pe}</M> en <M>{T2}.</M></Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
					<QuantityInput fieldId="s2" prefix={<M>s_2 =</M>} label="Specifieke entropie in punt 2" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { pe, T2, h2, s2 } }: Content['Solution']) {
		return <>
			<Par>We kunnen direct opzoeken dat stoom met een druk van <M>{pe}</M> en een temperatuur van <M>{T2}</M> een specifieke enthalpie heeft van <M>h_2 = {h2}</M> en een specifieke entropie van <M>s_2 = {s2}.</M></Par>
		</>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Beredeneer wat de entropie van de damp is in punt 3.</Par>
			<StepInputArea>
				<QuantityInput fieldId="s3" prefix={<M>s_3 =</M>} label="Specifieke entropie in punt 3" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { s3 } }: Content['Solution']) {
		return <Par>Gegeven is dat de turbine isentropisch werkt. Dat betekent dat de entropie van de stoom niet verandert gedurende dit proces. Hierdoor geldt <BM>s_3 = s_2 = {s3}.</BM></Par>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bereken de enthalpie van de damp in punt 3.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { hx0, hx1, sx0, sx1, x3, h3, s3 } }: Content['Solution']) {
		return <Par>We weten de entropie <M>s_3.</M> Om de bijbehorende enthalpie <M>h_3</M> te vinden hebben we de dampfractie <M>x_3</M> nodig. Deze vinden we via <BM>x_3 = \frac(s_3 - s_(x=0))(s_(x=1) - s_(x=0)) = \frac({s3.value} - {sx0.value})({sx1.value} - {sx0.value}) = {x3.setDecimals(3)}.</BM> Via deze dampfractie kunnen we de enthalpie vinden als <BM>h_3 = h_(x=0) + x \left(h_(x=1) - h_(x=0)\right) = {hx0.value} + {x3.setDecimals(3).value} \cdot \left({hx1.value} - {hx0.value}\right) = {h3}.</BM> Hiermee zijn alle enthalpieën van de cyclus bekend.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
})
