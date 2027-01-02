import { Circle, Curve, Line } from '@step-wise/drawing'
import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { type Quantity, Unit } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { MollierDiagram } from 'ui/modules/content/physics/thermodynamics/humidity'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'
import { useColor } from 'ui/theme'

// Definition.
const definition = physicsExercises.thermodynamics.humidity.analyseAirco.exercises.analyseAircoPower
type Content = StepExerciseComponentData<typeof definition>

const linePoints = maximumHumidityByTemperature.inputAxes[0]!.map((T, index): [number, number] => [(maximumHumidityByTemperature.outputGrids[0]![index] as Quantity).number, T.number])

// Main problem.
function Problem({ solution: { T1, startRH, T4, endRH, mdot } }: Content['Problem']) {
	return <>
		<Par>Een grote airconditioning-installatie koelt continu <M>{mdot}</M> lucht met temperatuur <M>{T1}</M> en relatieve luchtvochtigheid <M>{startRH}</M> af tot temperatuur <M>{T4}</M> en relatieve luchtvochtigheid <M>{endRH}.</M> Om dit te kunnen doen koelt de airco eerst de lucht sterk af en warmt het de lucht daarna weer ietsje op. Het gehele proces gebeurt op atmosferische druk. Bereken het koelvermogen waarmee de lucht afgekoeld wordt en het verwarmingsvermogen waarmee de lucht daarna weer opgewarmd wordt.</Par>
		<MollierDiagram maxWidth={500} />
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="Pcool" prefix={<M>P_(koel) =</M>} label="Koelvermogen" positive={true} />
				<QuantityInput fieldId="Pheat" prefix={<M>P_(warm) =</M>} label="Verwarmingsvermogen" positive={true} />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bepaal de temperatuur tot waar de lucht gekoeld wordt.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T3" prefix={<M>T_(tussen) =</M>} label="Tussentemperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T3, T4, startAH, endAH, endRH } }: Content['Solution']) {
		const color = useColor('primary')

		const point1: [number, number] = [startAH.number, T1.number]
		const point2: [number, number] = [startAH.number, T2.number]
		const point3: [number, number] = [endAH.number, T3.number]
		const point4: [number, number] = [endAH.number, T4.number]
		const points = [point2, ...linePoints.filter(point => point[1] < T2.number && point[1] > T3.number).reverse(), point3]

		return <>
			<Par>De uitstromende lucht heeft een temperatuur van <M>{T4}</M> en een relatieve luchtvochtigheid van <M>{endRH.setUnit('%')}.</M> De absolute luchtvochtigheid hier is dus <M>{endAH}.</M> Om op deze absolute luchtvochtigheid te komen is de lucht hiervoor (op 100% luchtvochtigheid) gekoeld tot <M>T_(tussen) = {T3},</M> af te lezen uit ons Mollier-diagram.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[point1, point2]} style={{ stroke: color, strokeWidth: 2 }} />
				<Curve positions={points} smoothing={{ mode: 'through' }} style={{ stroke: color, strokeWidth: 2 }} />
				<Line positions={[point3, point4]} style={{ stroke: color, strokeWidth: 2 }} />
				<Line positions={[[point3[0], 0], point3, [0, point3[1]]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
				<Circle center={point1} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point2} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point3} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point4} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bepaal de warmte per kilogram lucht (in <M>{new Unit('J/kg')}</M> of <M>{new Unit('kJ/kg')}</M>) die bij het afkoelen afgevoerd wordt uit de lucht. Bepaal net zo de warmte per kilogram lucht die bij het opwarmen toegevoerd wordt aan de lucht.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="qcool" prefix={<M>q_(af) =</M>} label="Afgevoerde warmte" positive={true} />
					<QuantityInput fieldId="qheat" prefix={<M>q_(toe) =</M>} label="Toegevoerde warmte" positive={true} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T3, T4, cp, qcool, qheat } }: Content['Solution']) {
		return <Par>Eerst wordt de lucht op constante druk afgekoeld van <M>T_(in) = {T1}</M> tot <M>T_(tussen) = {T3}.</M> De warmte die hierbij uit elke kilogram lucht gehaald moet worden is <BM>q_(af) = c_p \left(T_(in) - T_(tussen)\right) = {cp.value} \cdot \left({T1.value} - {T3.value}\right) = {qcool}.</BM> Vervolgens wordt de lucht op constante druk opgewarmd van <M>T_(tussen) = {T3}</M> tot <M>T_(uit) = {T4}.</M> De warmte die hierbij aan elke kilogram lucht wordt toegevoerd is <BM>q_(toe) = c_p \left(T_(uit) - T_(tussen)\right) = {cp.value} \cdot \left({T4.value} - {T3.value}\right) = {qheat}.</BM></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bepaal aan de hand van de warmtestromen en de massastroom lucht wat het koelvermogen en het verwarmingsvermogen zijn.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Pcool" prefix={<M>P_(koel) =</M>} label="Koelvermogen" positive={true} />
					<QuantityInput fieldId="Pheat" prefix={<M>P_(warm) =</M>} label="Verwarmingsvermogen" positive={true} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { qcool, qheat, mdot, Pcool, Pheat } }: Content['Solution']) {
		return <>
			<Par>We weten de hoeveelheid warmte die uit elke kilogram lucht wordt gehaald. Ook weten we hoeveel kilogram lucht er elke seconde langsstroomt. Zo zien we ook hoeveel warmte we elke seconde uit de lucht moeten halen. Dit volgt via <BM>P_(koel) = \dot(m) q_(koel) = {mdot.value} \cdot {qcool.value} = {Pcool}.</BM> Op identieke wijze vinden we ook het verwarmingsvermogen als <BM>P_(warm) = \dot(m) q_(warm) = {mdot.value} \cdot {qheat.value} = {Pheat}.</BM> Deze waarden kunnen indien nodig vervolgens weer gebruikt worden om een schatting te maken van het vermogen van de airco. Dit hangt wel af van de efficiëntie van het koelproces, dus daar gaan we hier verder niet op in.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
