import { Unit } from '@step-wise/physics-core'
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
const readMollierDiagramAH = exercises.physics.thermodynamics.humidity.readMollierDiagram.exercises.readMollierDiagramAH
type Content = MonoExerciseComponentData<typeof readMollierDiagramAH>

// Problem.
function Problem({ parameters: { T, RH } }: Content['Problem']) {
	return <>
		<Par>Buiten is de temperatuur <M>{T}</M> en de relatieve luchtvochtigheid <M>{RH}.</M> Wat is de absolute luchtvochtigheid, in <M>{new Unit('g/kg')}?</M></Par>
		<MollierDiagram maxWidth={500} />
		<QuantityInput fieldId="AH" prefix={<M>AV =</M>} label="Absolute luchtvochtigheid" />
	</>
}

// Solution.
function Solution({ parameters: { T, RH }, solution }: Content['Solution']) {
	const color = useColor('primary')
	if (!solution) return null
	const { AHmax, AH } = solution
	return <>
		<Par>In het Mollier diagram kunnen we direct bij <M>T = {T}</M> en <M>RV = {RH.setUnit('%')}</M> opzoeken dat <M>AV = {AH}.</M></Par>
		<MollierDiagram maxWidth={500}>
			<Line positions={[[AHmax.number, 0], [AHmax.number, T.number], [0, T.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
			<Line positions={[[AH.number, 0], [AH.number, T.number]]} style={{ stroke: color, strokeDasharray: '4 2' }} />
			<Circle center={[AHmax.number, T.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
			<Circle center={[AH.number, T.number]} radius={{ pixelDistance: 3 }} style={{ fill: color }} />
		</MollierDiagram>
		<Par>Eventueel hadden we als omweg ook op kunnen zoeken dat <BM>AV_(max) = {AHmax}.</BM> Hiermee volgt de absolute luchtvochtigheid als <BM>AV = RV \cdot AV_(max) = {RH.setUnit('').value} \cdot {AHmax.value} = {AH}.</BM></Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(readMollierDiagramAH, { Problem, Solution })
