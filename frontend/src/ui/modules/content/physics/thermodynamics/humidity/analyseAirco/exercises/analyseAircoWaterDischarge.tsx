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
const definition = physicsExercises.thermodynamics.humidity.analyseAirco.exercises.analyseAircoWaterDischarge
type Content = StepExerciseComponentData<typeof definition>

const linePoints = maximumHumidityByTemperature.inputAxes[0]!.map((T, index): [number, number] => [(maximumHumidityByTemperature.outputGrids[0]![index] as Quantity).number, T.number])

// Main problem.
function Problem({ solution: { T1, startRH, T4, endRH } }: Content['Problem']) {
	return <>
		<Par>Een airconditioning-systeem krijgt lucht met temperatuur <M>{T1}</M> en relatieve luchtvochtigheid <M>{startRH}</M> binnen. Hij levert vervolgens lucht met temperatuur <M>{T4}</M> en relatieve luchtvochtigheid <M>{endRH}.</M> Om dit te kunnen doen koelt de airco eerst de lucht af en warmt het de lucht daarna weer ietsje op. Bereken de temperatuur tot waar de airco de lucht afkoelt. Vind ook de hoeveelheid water per kilogram lucht (in <M>{new Unit('g/kg')}</M>) die hierbij condenseert en afgevoerd wordt.</Par>
		<MollierDiagram maxWidth={500} />
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="T3" prefix={<M>T_(tussen) =</M>} label="Tussentemperatuur" />
				<QuantityInput fieldId="dAH" prefix={<M>\frac(m_(water))(m_(lucht)) =</M>} label="Afgevoerde water" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bepaal de absolute luchtvochtigheid van de instromende lucht.</Par>
			<StepInputArea>
				<QuantityInput fieldId="startAH" prefix={<M>AV_(in) =</M>} label="Absolute luchtvochtigheid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, startRH, startAH } }: Content['Solution']) {
		const color = useColor('primary')

		return <>
			<Par>Bij een temperatuur van <M>{T1}</M> en een relatieve luchtvochtigheid van <M>{startRH.setUnit('%')}</M> kunnen we opzoeken dat de absolute luchtvochtigheid <M>AH_(in) = {startAH}</M> is.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[[startAH.number, 0], [startAH.number, T1.number], [0, T1.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
				<Circle center={[startAH.number, T1.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bepaal de absolute luchtvochtigheid van de uitstromende lucht.</Par>
			<StepInputArea>
				<QuantityInput fieldId="endAH" prefix={<M>AV_(uit) =</M>} label="Absolute luchtvochtigheid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T4, endRH, endAH } }: Content['Solution']) {
		const color = useColor('primary')

		return <>
			<Par>Bij een temperatuur van <M>{T4}</M> en een relatieve luchtvochtigheid van <M>{endRH.setUnit('%')}</M> kunnen we opzoeken dat de absolute luchtvochtigheid <M>AH_(uit) = {endAH}</M> is.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[[endAH.number, 0], [endAH.number, T4.number], [0, T4.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
				<Circle center={[endAH.number, T4.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Om op deze absolute luchtvochtigheid <M>AV_(uit)</M> te komen wordt de lucht afgekoeld. Bepaal bij welke temperatuur deze absolute luchtvochtigheid bereikt wordt.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T3" prefix={<M>T_(tussen) =</M>} label="Tussentemperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T3, T4, startAH, endAH } }: Content['Solution']) {
		const color = useColor('primary')

		const point1: [number, number] = [startAH.number, T1.number]
		const point2: [number, number] = [startAH.number, T2.number]
		const point3: [number, number] = [endAH.number, T3.number]
		const point4: [number, number] = [endAH.number, T4.number]
		const points = [point2, ...linePoints.filter(point => point[1] < T2.number && point[1] > T3.number).reverse(), point3]

		return <>
			<Par>We bekijken de gehele cyclus. Bij het opwarmen/afkoelen van lucht blijft de absolute luchtvochtigheid altijd constant. We gaan vanaf het beginpunt dus verticaal omlaag in het Mollier diagram.</Par>
			<Par>Na verloop van tijd bereiken we de 100% luchtvochtigheidslijn. Als we nu nog verder afkoelen (wat we ook doen) dan zal vocht in de lucht condenseren en als druppels naar beneden vallen. Immers, de relatieve luchtvochtigheid kan nooit groter dan 100% worden. De 100% luchtvochtigheidslijn geeft vervolgens aan hoeveel vocht er nog in de lucht overblijft.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[point1, point2]} style={{ stroke: color, strokeWidth: 2 }} />
				<Curve positions={points} smoothing={{ mode: 'through' }} style={{ stroke: color, strokeWidth: 2 }} />
				<Line positions={[point3, point4]} style={{ stroke: color, strokeWidth: 2 }} />
				<Circle center={point1} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point2} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point3} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point4} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
			<Par>We weten dat de lucht uiteindelijk een absolute luchtvochtigheid van <M>{endAH}</M> heeft. Als we de 100% luchtvochtigheidslijn volgen tot dit punt, dan zien we dat dit bij een temperatuur van <M>T_(tussen) = {T3}</M> is. De airco koelt de lucht dus tot deze temperatuur.</Par>
		</>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bepaal hoeveel water per kilogram lucht (in <M>{new Unit('g/kg')}</M>) tijdens het koelen gecondenseerd is.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dAH" prefix={<M>\frac(m_(water))(m_(lucht)) =</M>} label="Afgevoerde water" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { startAH, endAH, dAH } }: Content['Solution']) {
		return <Par>De instromende lucht bevat <M>AH_(in) = {startAH}</M> aan water. De uitstromende lucht bevat <M>AH_(uit) = {endAH}</M> aan water. Dat betekent dat er <BM>\Delta AH = AH_(in) - AH_(uit) = {startAH.value} - {endAH.value} = {dAH}</BM> aan water is "verdwenen". Dit water is gecondenseerd en wordt door de airco afgevoerd.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
