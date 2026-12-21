import { type DrawingView, DrawingFigure } from '@step-wise/drawing'
import { Force, Moment } from '@step-wise/engineering-diagrams'
import { deriveLoadNames, isForce } from '@step-wise/engineering-mechanics'
import { type ExerciseCollection, ExerciseOptionsProvider, LocalExerciseSession } from '@step-wise/exercise-manager'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'
import { freeBodyDiagramDemo } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'

import { createMechanicsMonoExerciseComponent } from 'ui/eduTools/exercises/createMechanicsMonoExerciseComponent'

import { MechanicsTestSchematic } from './MechanicsFormTest'

type Content = MonoExerciseComponentData<typeof freeBodyDiagramDemo>
const view: DrawingView = { type: 'identity', width: 480, height: 300 }

function Problem({ parameters: { points } }: Content['Problem']) {
	return <>
		<p>Draw an upward force at A and a clockwise moment at B.</p>
		<FreeBodyDiagramInput fieldId="loads" view={view} allowedPoints={points} getLoadNames={loads => deriveLoadNames(loads, [{ name: 'A', position: points[0] }, { name: 'B', position: points[1] }])}>
			<MechanicsTestSchematic points={points} />
		</FreeBodyDiagramInput>
	</>
}

function Solution({ parameters: { points }, solution }: Content['Solution']) {
	if (!solution) return null
	return <DrawingFigure view={view} maxWidth={480}>
		<MechanicsTestSchematic points={points} />
		{solution.loads.map((load, index) => isForce(load)
			? <Force key={index} position={load.position} angle={load.angle} applicationPointAt={load.applicationPointAt} />
			: <Moment key={index} position={load.position} clockwise={load.clockwise} openingDirection={load.openingDirection} />)}
	</DrawingFigure>
}

const Exercise = createMechanicsMonoExerciseComponent(freeBodyDiagramDemo, { Problem, Solution })
const exercises: ExerciseCollection<undefined> = [{ exerciseId: 'freeBodyDiagramDemo', definition: freeBodyDiagramDemo, component: Exercise }]

export function MechanicsExerciseTest() {
	return <ExerciseOptionsProvider teacherMode strictChecks={import.meta.env.DEV}>
		<LocalExerciseSession exercises={exercises} context={undefined} mode="demo" fallback="Starting exercise…" />
	</ExerciseOptionsProvider>
}
