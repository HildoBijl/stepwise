import { Vector } from '@step-wise/geometry'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { BoundedLine, Polygon, RightAngle, CornerLabel } from '@step-wise/drawing'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, createStepExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

import { GeometryFigure } from '../../../figures'

// Definition.
const definition = exercises.mathematics.geometry.anglesAndDistances.determine2DAngles.exercises.determine2DAnglesTriangleX
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { variables } = solution
	return <>
		<Par><Translation>Two intersecting lines bound two triangles. Calculate angle <M>{variables.gamma}</M> in degrees.</Translation></Par>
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
	Solution({ solution: { variables, a, alpha } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> For the blue triangle this gives the equation <BM>{variables.alpha} + 90^\circ + {a}^\circ = 180^\circ.</BM> Solving for <M>{variables.alpha}</M> gives <BM>{variables.alpha} = 180^\circ - 90^\circ - {a}^\circ = {alpha}^\circ.</BM></Translation></Par>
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
		return <Par><Translation>Vertically opposite angles are equal, so <BM>{variables.beta} = {variables.alpha} = {beta}^\circ.</BM></Translation></Par>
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
	Solution({ solution: { variables, b, beta, gamma } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> For the red triangle this gives the equation <BM>{variables.gamma} + {beta}^\circ + {b}^\circ = 180^\circ.</BM> Solving for <M>{variables.gamma}</M> gives <BM>{variables.gamma} = 180^\circ - {beta}^\circ - {b}^\circ = {gamma}^\circ.</BM></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ solution, showAlpha = 0, showBeta = 0, showGamma = 0 }: Pick<Content['Problem'], 'solution'> & { showAlpha?: number, showBeta?: number, showGamma?: number }) {
	const points = getPoints(solution)
	const { middle, right, topRight, left, bottomLeft } = points
	const { variables, rotation, reflection, a, b, alpha, beta, gamma } = solution

	// Define settings.
	const labelLetterSize = 22
	const labelNumberSize = 30


	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Polygon positions={[right, topRight, middle]} style={{ fill: '#aaccff' }} />
		<Polygon positions={[left, bottomLeft, middle]} style={{ fill: '#ffaabb' }} />
		<BoundedLine through={[left, right]} style={{ strokeWidth: 2 }} />
		<BoundedLine through={[bottomLeft, topRight]} style={{ strokeWidth: 2 }} />
		<RightAngle positions={[middle, right, topRight]} size={{ pixelDistance: 10 }} />

		{showAlpha === 0 ? null : <CornerLabel positions={[right, middle, topRight]} size={{ pixelDistance: showAlpha === 1 ? labelLetterSize : labelNumberSize }}>{showAlpha === 1 ? <M>{variables.alpha}</M> : <M>{alpha}^\circ</M>}</CornerLabel>}
		{showBeta === 0 ? null : <CornerLabel positions={[left, middle, bottomLeft]} size={{ pixelDistance: showBeta === 1 ? labelLetterSize : labelNumberSize }}>{showBeta === 1 ? <M>{variables.beta}</M> : <M>{beta}^\circ</M>}</CornerLabel>}
		{showGamma === 0 ? null : <CornerLabel positions={[left, bottomLeft, middle]} size={{ pixelDistance: showGamma === 1 ? labelLetterSize : labelNumberSize }}>{showGamma === 1 ? <M>{variables.gamma}</M> : <M>{gamma}^\circ</M>}</CornerLabel>}

		<CornerLabel positions={[right, topRight, middle]} size={{ pixelDistance: labelNumberSize }}><M>{a}^\circ</M></CornerLabel>
		<CornerLabel positions={[bottomLeft, left, middle]} size={{ pixelDistance: labelNumberSize }}><M>{b}^\circ</M></CornerLabel>
	</GeometryFigure>
}

function getPoints(solution: Content['Problem']['solution']) {
	const { b, alpha, beta, gamma } = solution

	// Determine points in the drawing. First do the right triangle.
	const middle = new Vector(0, 0)
	const topRight = Vector.fromPolar(1, -alpha * Math.PI / 180)
	const right = new Vector(topRight.x, 0)

	// Then do the left triangle.
	const horizontalDistance = (gamma >= b ? 1 : Math.sin(gamma * Math.PI / 180) / Math.sin(b * Math.PI / 180))
	const diagonalDistance = (gamma <= b ? 1 : Math.sin(b * Math.PI / 180) / Math.sin(gamma * Math.PI / 180))
	const left = new Vector(-horizontalDistance, 0)
	const bottomLeft = Vector.fromPolar(diagonalDistance, Math.PI - beta * Math.PI / 180)

	// Return everything together.
	return { middle, right, topRight, left, bottomLeft }
}

// Build.
export const exerciseComponent = createStepExerciseComponent(definition, {
	Problem,
	steps: [findAlpha, findBeta, findGamma],
})
