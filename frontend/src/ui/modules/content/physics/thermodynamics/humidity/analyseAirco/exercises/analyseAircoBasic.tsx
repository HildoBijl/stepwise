import { Circle, Curve, Line } from '@step-wise/drawing'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { Quantity } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { MollierDiagram } from 'ui/modules/content/physics/thermodynamics/humidity'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'
import { useColor } from 'ui/theme'

// Definition.
const definition = physicsExercises.thermodynamics.humidity.analyseAirco.exercises.analyseAircoBasic
type Content = StepExerciseComponentData<typeof definition>

const linePoints = maximumHumidityByTemperature.inputAxes[0]!.map((T, index): [number, number] => [(maximumHumidityByTemperature.outputGrids[0]![index] as Quantity).number, T.number])

// Main problem.
function Problem({ solution: { T1, T3, T4, startRH } }: Content['Problem']) {
	return <>
		<Par>Een airconditioning-systeem krijgt lucht met temperatuur <M>{T1}</M> en relatieve luchtvochtigheid <M>{startRH}</M> binnen. De airco koelt deze lucht eerst af tot <M>{T3}</M> en warmt het vervolgens weer op tot <M>{T4}.</M> Bereken de relatieve luchtvochtigheid waarmee de lucht uit deze airco komt.</Par>
		<MollierDiagram maxWidth={500} />
		<StepInputArea>
			<QuantityInput fieldId="endRH" prefix={<M>RV_(uit) =</M>} label="Relatieve luchtvochtigheid" requireUnit={false} />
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
	Problem({ solution: { T3 } }: Content['Problem']) {
		return <>
			<Par>De instromende lucht koelt af tot <M>{T3}</M>. Bepaal de absolute luchtvochtigheid van de lucht op dat moment.</Par>
			<StepInputArea>
				<QuantityInput fieldId="endAH" prefix={<M>AV_(tussen) =</M>} label="Absolute luchtvochtigheid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T3, startAH, endAH } }: Content['Solution']) {
		const color = useColor('primary')

		const point1: [number, number] = [startAH.number, T1.number]
		const point2: [number, number] = [startAH.number, T2.number]
		const point3: [number, number] = [endAH.number, T3.number]
		const points = [point2, ...linePoints.filter(point => point[1] < T2.number && point[1] > T3.number).reverse(), point3]

		return <>
			<Par> Bij het opwarmen/afkoelen van lucht blijft de absolute luchtvochtigheid altijd constant.We gaan vanaf het vorige punt dus verticaal omlaag in het Mollier diagram.</Par>
			<Par>Voordat we de <M>{T3}</M> bereiken komen we echter op de 100% luchtvochtigheidslijn aan. De luchtvochtigheid kan nooit hoger dan 100% worden. Dit betekent dat een deel van de vocht in de lucht gaat condenseren en als druppels naar beneden valt.</Par>
			<Par>Bij het condenseren blijft de relatieve luchtvochtigheid 100%. Als we uiteindelijk de <M>{T3}</M> bereiken, dan kunnen we dus direct de absolute luchtvochtigheid aflezen. Deze is <M>AH_(tussen) = {endAH}.</M> Dit is de hoeveelheid vocht die nog over is in de lucht. De rest is gecondenseerd.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[point1, point2]} style={{ stroke: color, strokeWidth: 2 }} />
				<Curve positions={points} smoothing={{ mode: 'through' }} style={{ stroke: color, strokeWidth: 2 }} />
				<Circle center={point1} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point2} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point3} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
		</>
	},
}

// Step 3.
const step3 = {
	Problem({ solution: { T4 } }: Content['Problem']) {
		return <>
			<Par>Vervolgens wordt de lucht opgewarmd tot <M>{T4}.</M> Bepaal de relatieve luchtvochtigheid na afloop.</Par>
			<StepInputArea>
				<QuantityInput fieldId="endRH" prefix={<M>RV_(uit) =</M>} label="Relatieve luchtvochtigheid" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2, T3, T4, startAH, endRH, endAH } }: Content['Solution']) {
		const color = useColor('primary')

		const point1: [number, number] = [startAH.number, T1.number]
		const point2: [number, number] = [startAH.number, T2.number]
		const point3: [number, number] = [endAH.number, T3.number]
		const point4: [number, number] = [endAH.number, T4.number]
		const points = [point2, ...linePoints.filter(point => point[1] < T2.number && point[1] > T3.number).reverse(), point3]

		return <>
			<Par>Vanaf het vorige punt gaan we recht omhoog, met constante absolute luchtvochtigheid <M>AH = {endAH},</M> tot we de <M>{T4}</M> bereikt hebben. Op dit punt is de relatieve luchtvochtigheid <M>RV_(uit) = {endRH.setUnit('%')}.</M> Dit is de relatieve luchtvochtigheid van de uitstromende lucht.</Par>
			<MollierDiagram maxWidth={500}>
				<Line positions={[point1, point2]} style={{ stroke: color, strokeWidth: 2 }} />
				<Curve positions={points} smoothing={{ mode: 'through' }} style={{ stroke: color, strokeWidth: 2 }} />
				<Line positions={[point3, point4]} style={{ stroke: color, strokeWidth: 2 }} />
				<Line positions={[point4, [0, point4[1]]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
				<Circle center={point1} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point2} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point3} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
				<Circle center={point4} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			</MollierDiagram>
			<Par>Over het algemeen wordt een relatieve luchtvochtigheid tussen de grofweg <M>{new Quantity('45%')}</M> en <M>{new Quantity('60%')}</M> als comfortabel beschouwd, dus deze airco lijkt goed afgesteld te zijn.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
