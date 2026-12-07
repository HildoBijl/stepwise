import React from 'react'

import { Transformation, Vector, Line } from '@step-wise/geometry'
import { M, BM } from '@step-wise/math-display'

import { Par } from 'ui/components'
import { DrawingFigure, Polygon, BoundedLine, CornerLabel } from '@step-wise/drawing'
import { InputSpace } from 'ui/form'
import { ExpressionInput } from 'ui/inputs'
import { useSolution, StepExercise, getFieldInputFeedback } from 'ui/eduTools'

export default function Exercise() {
	return <StepExercise Problem={Problem} steps={steps} getFeedback={getFeedback} />
}

const Problem = () => {
	const { variables } = useSolution()
	return <>
		<Par>Twee parallelle lijnen omsluiten twee driehoeken. Bereken hoek <M>{variables.gamma}</M> in graden.</Par>
		<ExerciseFigure showGamma={1} />
		<InputSpace>
			<ExpressionInput id="gamma" prelabel={<M>{variables.gamma}=</M>} size="s" settings={ExpressionInput.settings.withFractions} validate={ExpressionInput.validation.numeric} />
		</InputSpace>
	</>
}

const steps = [
	{
		Problem: () => {
			const { variables } = useSolution()
			return <>
				<Par>Bepaal de hoek <M>{variables.alpha}</M> uit de onderstaande figuur.</Par>
				<ExerciseFigure showAlpha={1} />
				<InputSpace>
					<ExpressionInput id="alpha" prelabel={<M>{variables.alpha}=</M>} size="s" settings={ExpressionInput.settings.withFractions} validate={ExpressionInput.validation.numeric} />
				</InputSpace>
			</>
		},
		Solution: ({ variables, a, alpha }) => {
			return <Par>De som van de hoeken van een driehoek is <M>180^\circ.</M> Voor de blauwe driehoek geeft dit de vergelijking <BM>{variables.alpha} + 90^\circ + {a}^\circ = 180^\circ.</BM> Dit oplossen voor <M>{variables.alpha}</M> resulteert in <BM>{variables.alpha} = 180^\circ - 90^\circ - {a}^\circ = {alpha}^\circ.</BM></Par>
		},
	},
	{
		Problem: () => {
			const { variables } = useSolution()
			return <>
				<Par>Bepaal de hoek <M>{variables.beta}</M> uit de onderstaande figuur.</Par>
				<ExerciseFigure showAlpha={2} showBeta={1} />
				<InputSpace>
					<Par>
						<ExpressionInput id="beta" prelabel={<M>{variables.beta}=</M>} size="s" settings={ExpressionInput.settings.withFractions} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ variables, beta }) => {
			return <Par>Vanuit het principe van Z-hoeken zien we dat <BM>{variables.beta} = {variables.alpha} = {beta}^\circ.</BM></Par>
		},
	},
	{
		Problem: () => {
			const { variables } = useSolution()
			return <>
				<Par>Bepaal de hoek <M>{variables.gamma}</M> uit de onderstaande figuur.</Par>
				<ExerciseFigure showAlpha={2} showBeta={2} showGamma={1} />
				<InputSpace>
					<Par>
						<ExpressionInput id="gamma" prelabel={<M>{variables.gamma}=</M>} size="s" settings={ExpressionInput.settings.withFractions} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: ({ variables, b, beta, gamma }) => {
			return <Par>De som van de hoeken van een driehoek is <M>180^\circ.</M> Voor de rode driehoek geeft dit de vergelijking <BM>{variables.gamma} + {beta}^\circ + {b}^\circ = 180^\circ.</BM> Dit oplossen voor <M>{variables.gamma}</M> resulteert in <BM>{variables.gamma} = 180^\circ - {beta}^\circ - {b}^\circ = {gamma}^\circ.</BM></Par>
		},
	},
]

function getFeedback(exerciseData) {
	return getFieldInputFeedback(exerciseData, ['alpha', 'beta', 'gamma'])
}

function ExerciseFigure({ showAlpha = 0, showBeta = 0, showGamma = 0 }) {
	const solution = useSolution()
	const points = getPoints(solution)
	const { bottomLeft, bottomRight, topLeft, topRight } = points
	const { variables, rotation, reflection, a, b, c, alpha, beta, gamma } = solution

	// Define settings.
	const size = 300
	const labelLetterSize = 22
	const labelNumberSize = 30

	// Define the transformation.
	let pretransform = Transformation.fromRotation(rotation)
	if (reflection) pretransform = Transformation.fromHyperplaneReflection(Vector.getUnitVector(0, 2)).then(pretransform)

	// Render the figure.
	return <DrawingFigure view={{ type: 'fit', contentTransform: pretransform, points, maxWidth: size, maxHeight: size, margin: 20 }}>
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
	</DrawingFigure>
}

function getPoints(solution) {
	const { a, b, c, alpha, gamma } = solution

	// Determine points in the drawing.
	const bottomLeft = new Vector(0, 0)
	const topRight = Vector.fromPolar(1, -alpha * Math.PI / 180)
	const bottomRight = new Vector(Math.sin(b * Math.PI / 180) / Math.sin(a * Math.PI / 180), 0)
	const topLeft = topRight.subtract(new Vector(Math.sin(c * Math.PI / 180) / Math.sin(gamma * Math.PI / 180), 0))

	// Return everything together.
	return { bottomLeft, bottomRight, topLeft, topRight }
}
