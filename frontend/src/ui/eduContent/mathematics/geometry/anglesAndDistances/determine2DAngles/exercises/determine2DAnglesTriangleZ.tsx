import { Vector } from '@step-wise/geometry'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Polygon, BoundedLine, CornerLabel } from '@step-wise/drawing'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, createStepExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

import { GeometryFigure } from '../../../figures'

// Definition.
const definition = exercises.mathematics.geometry.anglesAndDistances.determine2DAngles.exercises.determine2DAnglesTriangleZ
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { variables } = solution
	return <>
		<Par><Translation>Two parallel lines enclose two triangles. Calculate angle <M>{variables.gamma}</M> in degrees.</Translation></Par>
		<ExerciseFigure solution={solution} showGamma={1} />
		<StepInputArea>
			<IntegerInput fieldId="gamma" prefix={<M>{variables.gamma}=</M>} positive />
		</StepInputArea>
	</>
}

// Step 1.
const findAlpha = {
	Problem({ solution }: Content['Problem']) {
		const { variables } = solution
		return <>
			<Par><Translation>Determine the angle <M>{variables.alpha}</M> in the figure below.</Translation></Par>
			<ExerciseFigure solution={solution} showAlpha={1} />
			<StepInputArea>
				<IntegerInput fieldId="alpha" prefix={<M>{variables.alpha}=</M>} positive />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, a, b, alpha } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> For the blue triangle this gives the equation <BM>{variables.alpha} + {a}^\circ + {b}^\circ = 180^\circ.</BM> Solving for <M>{variables.alpha}</M> gives <BM>{variables.alpha} = 180^\circ - {a}^\circ - {b}^\circ = {alpha}^\circ.</BM></Translation></Par>
	},
}

// Step 2.
const findBeta = {
	Problem({ solution }: Content['Problem']) {
		const { variables } = solution
		return <>
			<Par><Translation>Determine the angle <M>{variables.beta}</M> in the figure below.</Translation></Par>
			<ExerciseFigure solution={solution} showAlpha={2} showBeta={1} />
			<StepInputArea>
				<IntegerInput fieldId="beta" prefix={<M>{variables.beta}=</M>} positive />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, beta } }: Content['Solution']) {
		return <Par><Translation>Alternate interior angles are equal, so <BM>{variables.beta} = {variables.alpha} = {beta}^\circ.</BM></Translation></Par>
	},
}

// Step 3.
const findGamma = {
	Problem({ solution }: Content['Problem']) {
		const { variables } = solution
		return <>
			<Par><Translation>Determine the angle <M>{variables.gamma}</M> in the figure below.</Translation></Par>
			<ExerciseFigure solution={solution} showAlpha={2} showBeta={2} showGamma={1} />
			<StepInputArea>
				<IntegerInput fieldId="gamma" prefix={<M>{variables.gamma}=</M>} positive />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, c, beta, gamma } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> For the red triangle this gives the equation <BM>{variables.gamma} + {beta}^\circ + {c}^\circ = 180^\circ.</BM> Solving for <M>{variables.gamma}</M> gives <BM>{variables.gamma} = 180^\circ - {beta}^\circ - {c}^\circ = {gamma}^\circ.</BM></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ solution, showAlpha = 0, showBeta = 0, showGamma = 0 }: Pick<Content['Problem'], 'solution'> & { showAlpha?: number, showBeta?: number, showGamma?: number }) {
	const points = getPoints(solution)
	const { bottomLeft, bottomRight, topLeft, topRight } = points
	const { variables, rotation, reflection, a, b, c, alpha, beta, gamma } = solution

	// Define settings.
	const labelLetterSize = 22
	const labelNumberSize = 30


	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={[bottomLeft, topRight, bottomRight]} style={{ fill: '#aaccff' }} />
		<Polygon positions={[topLeft, bottomLeft, topRight]} style={{ fill: '#ffaabb' }} />
		<BoundedLine through={[bottomLeft, bottomRight]} style={{ strokeWidth: 2 }} />
		<BoundedLine through={[topLeft, topRight]} style={{ strokeWidth: 2 }} />

		{showAlpha === 0 ? null : <CornerLabel positions={[topRight, bottomLeft, bottomRight]} size={{ pixelDistance: showAlpha === 1 ? labelLetterSize : labelNumberSize }}>{showAlpha === 1 ? <M>{variables.alpha}</M> : <M>{alpha}^\circ</M>}</CornerLabel>}
		{showBeta === 0 ? null : <CornerLabel positions={[bottomLeft, topRight, topLeft]} size={{ pixelDistance: showBeta === 1 ? labelLetterSize : labelNumberSize }}>{showBeta === 1 ? <M>{variables.beta}</M> : <M>{beta}^\circ</M>}</CornerLabel>}
		{showGamma === 0 ? null : <CornerLabel positions={[topRight, topLeft, bottomLeft]} size={{ pixelDistance: showGamma === 1 ? labelLetterSize : labelNumberSize }}>{showGamma === 1 ? <M>{variables.gamma}</M> : <M>{gamma}^\circ</M>}</CornerLabel>}

		<CornerLabel positions={[bottomLeft, bottomRight, topRight]} size={{ pixelDistance: labelNumberSize }}><M>{a}^\circ</M></CornerLabel>
		<CornerLabel positions={[bottomLeft, topRight, bottomRight]} size={{ pixelDistance: labelNumberSize }}><M>{b}^\circ</M></CornerLabel>
		<CornerLabel positions={[topLeft, bottomLeft, topRight]} size={{ pixelDistance: labelNumberSize }}><M>{c}^\circ</M></CornerLabel>
	</GeometryFigure>
}

function getPoints(solution: Content['Problem']['solution']) {
	const { a, b, c, alpha, gamma } = solution

	// Determine points in the drawing.
	const bottomLeft = new Vector(0, 0)
	const topRight = Vector.fromPolar(1, -alpha * Math.PI / 180)
	const bottomRight = new Vector(Math.sin(b * Math.PI / 180) / Math.sin(a * Math.PI / 180), 0)
	const topLeft = topRight.subtract(new Vector(Math.sin(c * Math.PI / 180) / Math.sin(gamma * Math.PI / 180), 0))

	// Return everything together.
	return { bottomLeft, bottomRight, topLeft, topRight }
}

// Build.
export const exerciseComponent = createStepExerciseComponent(definition, {
	Problem,
	steps: [findAlpha, findBeta, findGamma],
})
