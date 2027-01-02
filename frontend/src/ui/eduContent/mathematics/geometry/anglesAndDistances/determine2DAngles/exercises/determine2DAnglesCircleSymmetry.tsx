import { Vector } from '@step-wise/geometry'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { Circle, BoundedLine, Line as SvgLine, RightAngle, CornerLabel } from '@step-wise/drawing'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, createStepExerciseComponent } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

import { GeometryFigure } from '../../../figures'

// Definition.
const definition = exercises.mathematics.geometry.anglesAndDistances.determine2DAngles.exercises.determine2DAnglesCircleSymmetry
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { a, variables } = solution
	return <>
		<Par><Translation>Two intersecting lines are tangent to a circle on opposite sides. A line is drawn from one point of tangency through the center of the circle. The given angle at the center is <M>{a}^\circ.</M> Calculate angle <M>{variables.delta}</M> in degrees.</Translation></Par>
		<ExerciseFigure solution={solution} showDelta={1} />
		<StepInputArea>
			<IntegerInput fieldId="delta" prefix={<M>{variables.delta}=</M>} positive />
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
	Solution({ solution: { variables, alpha } }: Content['Solution']) {
		return <Par><Translation>A tangent to a circle is always perpendicular to the radius at the point of contact. The angle must therefore be <M>{variables.alpha} = {alpha}^\circ</M>.</Translation></Par>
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
	Solution({ solution: { variables, a, beta } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> This gives the equation <M>{a}^\circ + 90^\circ + {variables.beta} = 180^\circ.</M> Solving for <M>{variables.beta}</M> gives <BM>{variables.beta} = 180^\circ - {a}^\circ - 90^\circ = {beta}^\circ.</BM></Translation></Par>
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
	Solution({ solution: { variables, gamma } }: Content['Solution']) {
		return <Par><Translation>We can use symmetry. Relative to the center of the circle, the two tangents are mirror images, so the corresponding angles are equal. Therefore <BM>{variables.gamma} = {variables.beta} = {gamma}^\circ.</BM></Translation></Par>
	},
}

// Step 4.
const findDelta = {
	Problem({ solution }: Content['Problem']) {
		const { variables } = solution
		return <>
			<Par><Translation>Determine the angle <M>{variables.delta}</M> in the figure below.</Translation></Par>
			<ExerciseFigure solution={solution} showAlpha={2} showBeta={2} showGamma={2} showDelta={1} />
			<StepInputArea>
				<IntegerInput fieldId="delta" prefix={<M>{variables.delta}=</M>} positive />
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, beta, gamma, delta } }: Content['Solution']) {
		return <Par><Translation>The angles of a triangle add up to <M>180^\circ.</M> For the large triangle with angle <M>{variables.delta}</M> this gives the equation <BM>{variables.delta} + 90^\circ + {beta}^\circ + {gamma}^\circ = 180^\circ.</BM> Solving for <M>{variables.delta}</M> gives <BM>{variables.delta} = 180^\circ - 90^\circ - {beta}^\circ - {gamma}^\circ = {delta}^\circ.</BM></Translation></Par>
	},
}

// Figure.
function ExerciseFigure({ solution, showAlpha = 0, showBeta = 0, showGamma = 0, showDelta = 0 }: Pick<Content['Problem'], 'solution'> & { showAlpha?: number, showBeta?: number, showGamma?: number, showDelta?: number }) {
	const points = getPoints(solution)
	const { top, center, right, bottom } = points
	const { variables, rotation, reflection, a, beta, gamma, delta } = solution
	const radius = top.subtract(center).magnitude

	// Define settings.
	const labelLetterSize = 22
	const labelNumberSize = 30


	// Render the figure.
	return <GeometryFigure points={points} rotation={rotation} reflection={reflection}>
		<Circle center={center} radius={radius} style={{ fill: '#aaccff', stroke: '#888888' }} />
		<SvgLine positions={[top, bottom]} />
		<SvgLine positions={[right, center]} />
		<BoundedLine through={[top, right]} style={{ strokeWidth: 2 }} />
		<BoundedLine through={[bottom, right]} style={{ strokeWidth: 2 }} />
		{showAlpha === 2 ? <RightAngle positions={[center, top, right]} size={{ pixelDistance: 10 }} /> : null}
		<Circle center={center} radius={radius / 40} style={{ fill: 'black' }} />

		{showAlpha === 1 ? <CornerLabel positions={[center, top, right]} size={{ pixelDistance: labelLetterSize }}><M>{variables.alpha}</M></CornerLabel> : null}
		{showBeta === 0 ? null : <CornerLabel positions={[top, right, center]} size={{ pixelDistance: showBeta === 1 ? labelLetterSize : labelNumberSize }}>{showBeta === 1 ? <M>{variables.beta}</M> : <M>{beta}^\circ</M>}</CornerLabel>}
		{showGamma === 0 ? null : <CornerLabel positions={[bottom, right, center]} size={{ pixelDistance: showGamma === 1 ? labelLetterSize : labelNumberSize }}>{showGamma === 1 ? <M>{variables.gamma}</M> : <M>{gamma}^\circ</M>}</CornerLabel>}
		{showDelta === 0 ? null : <CornerLabel positions={[right, bottom, top]} size={{ pixelDistance: showDelta === 1 ? labelLetterSize : labelNumberSize }}>{showDelta === 1 ? <M>{variables.delta}</M> : <M>{delta}^\circ</M>}</CornerLabel>}

		<CornerLabel positions={[right, center, top]} size={{ pixelDistance: labelNumberSize }}><M>{a}^\circ</M></CornerLabel>
	</GeometryFigure>
}

function getPoints(solution: Content['Problem']['solution']) {
	const { a, beta, gamma } = solution

	// Determine points in the drawing.
	const l = 1 * Math.tan(a * Math.PI / 180)
	const top = new Vector(0, 0)
	const center = new Vector(0, 1)
	const topLeft = new Vector(-1, 0) // Present for positioning.
	const bottomLeft = new Vector(-1, 2) // Present for positioning.
	const right = new Vector(l, 0)
	const bottom = new Vector(0, l * Math.tan((beta + gamma) * Math.PI / 180))

	// Return everything together.
	return { top, center, topLeft, bottomLeft, right, bottom }
}

// Build.
export const exerciseComponent = createStepExerciseComponent(definition, {
	Problem,
	steps: [findAlpha, findBeta, findGamma, findDelta],
})
