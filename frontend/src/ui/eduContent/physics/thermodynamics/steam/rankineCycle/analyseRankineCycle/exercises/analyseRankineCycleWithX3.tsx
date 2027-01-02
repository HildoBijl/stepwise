import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.steam.rankineCycle.analyseRankineCycle.exercises.analyseRankineCycleWithX3
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, pc, pe, T2, x3, mdot, P } }: Content['Problem']) {
	return <>
		<Par>Een stoomturbine gebruikt een Rankine-cyclus. Hierbij wordt het water eerst met een pomp gecomprimeerd naar <M>{pe}</M> (punt 1). De bijbehorende pomparbeid mag worden verwaarloosd. Op deze druk wordt het water verwarmd, verdampt en oververhit tot <M>{T2}</M> (punt 2). Van hieruit gaat de stoom in de turbine, waar het expandeert tot een druk van <M>{pc}</M> (punt 3). De stoomturbine werkt niet isentroop, maar wel is bekend dat de dampfractie na deze expansie <M>{x3}</M> is. Ten slotte wordt de stoom isobaar gecondenseerd tot water, tot de vloeistoflijn bereikt wordt (punt 4). Vanaf hier begint alles opnieuw. De stoomturbine heeft een {type === 1 ? <>massadebiet van <M>{mdot}.</M></> : <>geleverd vermogen van <M>{P}.</M></>} Bereken het isentropisch rendement van de turbine, en het (thermodynamisch) rendement en {type === 1 ? `het geleverde vermogen` : `het massadebiet`} van de gehele Rankine-cyclus.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} />
				<QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Thermodynamisch rendement" requireUnit={false} />
				{type === 1 ?
					<QuantityInput fieldId="P" prefix={<M>P =</M>} label="Geleverd vermogen" /> :
					<QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massadebiet" />}
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>We bekijken eerst de ideale Rankine-cyclus, waarbij de expansie in de turbine isentropisch verloopt. Hierbij hebben we niet een werkelijk punt <M>3</M> maar een fictief punt <M>3'.</M> Vind voor deze cyclus alle eigenschappen.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label={<span>Specifieke enthalpie in punt <M>1</M></span>} />
					<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label={<span>Specifieke enthalpie in punt <M>2</M></span>} />
					<QuantityInput fieldId="h3p" prefix={<M>h_(3') =</M>} label={<span>Specifieke enthalpie in punt <M>3'</M></span>} />
					<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label={<span>Specifieke enthalpie in punt <M>4</M></span>} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { pc, pe, T2, hx0, hx1, sx0, sx1, h1, h2, s2, s3p, x3p, h3p, h4 } }: Content['Solution']) {
		return <>
			<Par>Om deze ideale cyclus door te rekenen is het handig om in punt 4 te beginnen. Dit punt ligt op een druk van <M>{pc}</M> op de vloeistoflijn, waardoor <BM>h_4 = h_(x=0) = {h4}.</BM> Het water wordt via een pomp op een druk van <M>{pe}</M> gebracht, waarbij de pomparbeid te verwaarlozen is. Dit betekent dat <BM>h_1 = h_4 = {h1}.</BM> Vanaf hier wordt het water op constante druk aan het koken gebracht, verdampt en oververhit tot <M>{T2}.</M> De eigenschappen van de stoom kunnen we opzoeken als
				<BMList>
					<BMPart>h_2 = {h2},</BMPart>
					<BMPart>s_2 = {s2}.</BMPart>
				</BMList>
				In deze ideale Rankine-cyclus verloopt de expansie in de turbine isentroop. Zo komen we op het fictieve punt <M>3'.</M> Dit punt heeft als entropie dus <BM>s_(3') = s_2 = {s3p}.</BM> De dampfractie die hierbij hoort is <BM>x_(3') = \frac(s_(3') - s_(x=0))(s_(x=1) - s_(x=0)) = \frac({s3p.value} - {sx0.value})({sx1.value} - {sx0.value}) = {x3p.setDecimals(3)}.</BM> Via deze dampfractie vinden we de specifieke enthalpie in punt <M>3'</M> als <BM>h_(3') = h_(x=0) + x_(3') \left(h_(x=1) - h_(x=0)\right) = {hx0.value} + {x3p.setDecimals(3).value} \cdot \left({hx1.value} - {hx0.value}\right) = {h3p}.</BM> Hiermee zijn alle eigenschappen van deze ideale Rankine-cyclus bekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via de gegeven dampfractie de werkelijke specifieke enthalpie in punt <M>3.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { hx0, hx1, x3, h3 } }: Content['Solution']) {
		return <Par>Via de dampfractie <M>x_3</M> kunnen we direct de specifieke enthalpie <M>h_3</M> vinden als <BM>h_3 = h_(x=0) + x_3 \left(h_(x=1) - h_(x=0)\right) = {hx0.value} + {x3.value} \cdot \left({hx1.value} - {hx0.value}\right) = {h3}.</BM></Par>
	},
}

// Step 3.
const step3 = {
	Problem({ solution: { type } }: Content['Problem']) {
		return <>
			<Par>Bereken met behulp van de enthalpie-waarden het isentropisch rendement van de turbine en het (thermodynamisch) rendement van de cyclus. {type === 1 ? `Gebruik ook het massadebiet om het geleverde vermogen te berekenen.` : `Gebruik ook het geleverde vermogen om het massadebiet te berekenen.`}</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} /></Substep>
					<Substep substep={2}><QuantityInput fieldId="eta" prefix={<M>\eta =</M>} label="Rendement" requireUnit={false} /></Substep>
					<Substep substep={3}>{type === 1 ?
						<QuantityInput fieldId="P" prefix={<M>P =</M>} label="Geleverd vermogen" /> :
						<QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massadebiet" />}</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, h1, h2, h3p, h3, etai, wt, q, eta, mdot, P } }: Content['Solution']) {
		return <>
			<Par>We kunnen het isentropisch rendement van de turbine direct vinden via de definitie <BM>\eta_i = \frac(w_t)(w_t') = \frac(h_2 - h_3)(h_2 - h_(3')) = \frac({h2.value} - {h3.value})({h2.value} - {h3p.value}) = {etai}.</BM> Een isentropisch rendement van <M>{etai.setUnit('%')}</M> is redelijk realistisch voor een stoomturbine.</Par>
			<Par>Vervolgens berekenen we het (thermodynamisch) rendement van de cyclus. De technische arbeid die in de turbine geleverd wordt is <BM>w_t = h_2 - h_3 = {h2.value} - {h3.value} = {wt}.</BM> De warmte die wordt toegevoerd is <BM>q = h_2 - h_1 = {h2.value} - {h1.value} = {q}.</BM> Hiermee vinden we een rendement van <BM>\eta = \frac(\rm nuttig)(\rm invoer) = \frac(w_t)(q) = \frac{wt.value}{q.value} = {eta}.</BM> Een thermodynamisch rendement van <M>{eta.setUnit('%')}</M> is ook realistisch voor een stoomturbine.</Par>
			{type === 1 ?
				<Par>Om het geleverde vermogen te berekenen gebruiken we het massadebiet. Dit gaat via <BM>P = \dot(m) w_t = {mdot.value} \cdot {wt.value} = {P.setUnit('kW')}.</BM> Een vermogen van <M>{P}</M> is een realistische waarde voor een redelijk grote stoomturbine.</Par> :
				<Par>Om het massadebiet te berekenen gebruiken we het geleverde vermogen. We weten dat <M>P = \dot(m) w_t</M> waardoor <BM>\dot(m) = \frac(P)(w_t) = \frac{P.setUnit('kW').value}{wt.value} = {mdot}.</BM> Dit is een realistische waarde voor een redelijk grote stoomturbine.</Par>}
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
