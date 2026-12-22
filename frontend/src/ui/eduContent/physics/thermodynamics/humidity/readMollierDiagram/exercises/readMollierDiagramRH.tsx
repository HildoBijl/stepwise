import { Circle, Line } from '@step-wise/drawing'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { MollierDiagram } from 'ui/eduContent/physics/thermodynamics/humidity'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'
import { useColor } from 'ui/theme'

// Definition.
const readMollierDiagramRH = exercises.physics.thermodynamics.humidity.readMollierDiagram.exercises.readMollierDiagramRH
type Content = MonoExerciseComponentData<typeof readMollierDiagramRH>

// Problem.
function Problem({ parameters: { T, AH } }: Content['Problem']) {
	return <>
		<Par>In een ruimte van <M>{T}</M> is de absolute luchtvochtigheid <M>{AH}.</M> Wat is de relatieve luchtvochtigheid in deze ruimte?</Par>
		<MollierDiagram maxWidth={500} />
		<QuantityInput fieldId="RH" prefix={<M>RV =</M>} label="Relatieve luchtvochtigheid" requireUnit={false} />
	</>
}

// Solution.
function Solution({ parameters: { T, AH }, solution }: Content['Solution']) {
	const color = useColor('primary')
	if (!solution) return null
	const { RH, AHmax } = solution
	return <>
		<Par>In het Mollier diagram kunnen we direct bij <M>T = {T}</M> en <M>AV = {AH}</M> opzoeken dat <M>RV = {RH}.</M></Par>
		<MollierDiagram maxWidth={500}>
			<Line positions={[[AHmax.number, 0], [AHmax.number, T.number], [0, T.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
			<Line positions={[[AH.number, 0], [AH.number, T.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
			<Circle center={[AHmax.number, T.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			<Circle center={[AH.number, T.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
		</MollierDiagram>
		<Par>Eventueel hadden we als omweg ook op kunnen zoeken dat <BM>AV_(max) = {AHmax}.</BM> Hiermee volgt de relatieve luchtvochtigheid als <BM>RV = \frac(AV)(AV_(max)) = \frac{AH.value}{AHmax.value} = {RH.setUnit('')} = {RH.setUnit('%')}.</BM></Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(readMollierDiagramRH, { Problem, Solution })
