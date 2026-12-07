import React from 'react'

import { degreesToRadians, roundToDigits, integerRange } from '@step-wise/js-utils'
import { Transformation, Vector } from '@step-wise/geometry'
import { PrecisionNumber } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'

import { Par } from 'ui/components'
import { DrawingFigure, Polygon, CornerLabel, LineLabel } from '@step-wise/drawing'
import { useInput, InputSpace } from 'ui/form'
import { MultipleChoice, ExpressionInput } from 'ui/inputs'
import { useExerciseData, StepExercise, useSolution, getFieldInputFeedback, getMCFeedback } from 'ui/eduTools'

export default function Exercise() {
	return <StepExercise Problem={Problem} steps={steps} getFeedback={getFeedback} />
}

const Problem = ({ α, β, b, c }) => {
	const numSolutions = useInput('numSolutions')
	return <>
		<Par>Gegeven is een driehoek met zijden van <M>{b}</M> en <M>{c}.</M> De hoek tussen deze zijden is <M>{α}^\circ.</M> Bereken de hoek <M>{β}</M> tegenover de zijde van <M>{b}.</M> Vind alle mogelijke oplossingen en geef je antwoord in wiskundige notatie.</Par>
		<ExerciseFigure showβ={true} />
		<InputSpace>
			<MultipleChoice id="numSolutions" choices={[
				<>Er zijn geen oplossingen voor <M>{β}</M>.</>,
				<>Er is één oplossing voor <M>{β}</M>.</>,
				<>Er zijn twee oplossingen voor <M>{β}</M>.</>,
			]} />
			{numSolutions ? <Par>
				{integerRange(1, numSolutions).map(index => <ExpressionInput key={index} id={`β${numSolutions > 1 ? index : ''}`} prelabel={<M>{β}{numSolutions > 1 ? `_${index}` : ''}=</M>} size="m" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.numeric} persistent={true} />)}
			</Par> : null}
		</InputSpace>
	</>
}

const steps = [
	{
		Problem: ({ a }) => {
			const numSolutions = useInput('numSolutions')
			return <>
				<Par>Bepaal de resterende zijde <M>{a}.</M></Par>
				<ExerciseFigure showa={true} showβ={true} />
				<InputSpace>
					<MultipleChoice id="numSolutions" choices={[
						<>Er zijn geen oplossingen voor <M>{a}</M>.</>,
						<>Er is één oplossing voor <M>{a}</M>.</>,
						<>Er zijn twee oplossingen voor <M>{a}</M>.</>,
					]} />
					{numSolutions ? <Par>
						{integerRange(1, numSolutions).map(index => <ExpressionInput key={index} id={`a${numSolutions > 1 ? index : ''}`} prelabel={<M>{a}{numSolutions > 1 ? `_${index}` : ''}=</M>} size="m" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.numeric} persistent={true} />)}
					</Par> : null}
				</InputSpace>
			</>
		},
		Solution: ({ equation1Raw, equation1, a, variables }) => {
			return <>
				<Par>Als eerste bepalen we dat er voor dit probleem slechts één mogelijke driehoek is. Als we een hoek met twee aanliggende zijden weten, dan staat de gehele driehoek vast.</Par>
				<Par>De zijde <M>{variables.a}</M> kan vervolgens gevonden worden met de cosinusregel. Er zijn immers drie zijden bij dit probleem betrokken. Zo vinden we <BM>{equation1Raw}.</BM> Dit kan vereenvoudigd worden tot <BM>{equation1}.</BM> We lossen <M>{variables.a}</M> op door de wortel van beide kanten te nemen. Het resultaat is <BM>{variables.a} = {a}.</BM></Par>
			</>
		},
	},
	{
		Problem: ({ β, a }) => {
			return <>
				<Par>Druk <M>{β}</M> uit in <M>{a}.</M> Oftewel, los <M>{β}</M> op alsof <M>{a}</M> bekend is, maar vul de zojuist gevonden waarde voor <M>{a}</M> nog <em>niet</em> in.</Par>
				<InputSpace>
					<ExpressionInput id="βRaw" prelabel={<M>{β}=</M>} size="m" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.validWithVariables(a)} />
				</InputSpace>
			</>
		},
		Solution: ({ equation2Raw, equation2, intermediateEquation, βRaw, variables }) => {
			return <>
				<Par>We kunnen hier zowel de sinusregel als de cosinusregel toepassen. De sinusregel is iets minder handig, omdat we bij hoeken groter dan <M>90^\circ</M> dan mogelijk de verkeerde uitkomst krijgen. We zouden dan handmatig moeten controleren of <M>{variables.β}</M> groter of kleiner dan <M>{90}^\circ</M> is. Bij de cosinusregel treedt dit probleem niet op. Dus passen we de cosinusregel toe.</Par>
				<Par>Letterlijk zegt de cosinusregel dat <BM>{equation2Raw}.</BM> Vereenvoudigd kunnen we dit schrijven als <BM>{equation2}.</BM> Dit willen we oplossen voor <M>{variables.β}.</M> Als eerste lossen we <M>{intermediateEquation.left}</M> op als <BM>{intermediateEquation}.</BM> Via de omgekeerde cosinus volgt vervolgens dat <BM>{variables.β} = {βRaw}.</BM></Par>
			</>
		},
	},
	{
		Problem: ({ β, a }) => {
			return <>
				<Par>Vul op de plek van <M>{a}</M> de eerder gevonden oplossing in.</Par>
				<InputSpace>
					<ExpressionInput id="β" prelabel={<M>{β}=</M>} size="m" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.validWithVariables(a)} />
				</InputSpace>
			</>
		},
		Solution: ({ a, β, variables }) => {
			return <>
				<Par>We vervangen <M>{variables.a}</M> letterlijk voor <M>{a}.</M> Zo krijgen we (licht vereenvoudigd) de uitkomst <BM>{variables.β} = {β}.</BM> Dit komt overeen met een hoek van <M>{variables.β} \approx {new PrecisionNumber(roundToDigits(β.toNumber(), 3))}^\circ</M> wat lijkt te kloppen met de afbeelding.</Par>
			</>
		},
	},
]

function getFeedback(exerciseData) {
	// Determine MC feedback text in various cases.
	const numSolutionsText = [
		<>Nee. Er is zeker wel een driehoek die voldoet aan de gegeven waarden. Deze is immers bij de opgave getekend.</>,
		<>Inderdaad. Er is één driehoek die aan de gegeven waarden voldoet.</>,
		<>Nee, er zijn geen twee driehoeken die aan de gegeven waarden voldoen. Als je bij een driehoek de hoek en de twee aanliggende zijden weet, dan staat de gehele driehoek vast.</>,
	]

	// No feedback rules have been implemented.

	return {
		...getMCFeedback(exerciseData, { numSolutions: numSolutionsText }),
		...getFieldInputFeedback(exerciseData, ['a', 'βRaw', 'β']),
	}
}

function ExerciseFigure({ showa, showβ }) {
	const { parameters } = useExerciseData()
	const solution = useSolution()
	const points = getPoints(solution)
	const { rotation, reflection, α, β, a, b, c } = parameters

	// Define the transformation.
	let pretransform = Transformation.fromRotation(rotation)
	if (reflection) pretransform = Transformation.fromHyperplaneReflection(Vector.getUnitVector(0, 2)).then(pretransform)
	const labelSize = 30

	// Render the figure.
	return <DrawingFigure view={{ type: 'fit', contentTransform: pretransform, points, maxWidth: 300, maxHeight: 300, margin: 20 }}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{c}</M></LineLabel>
		{showa ? <LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{a}</M></LineLabel> : null}
		<LineLabel positions={[points[2], points[0]]} oppositeTo={points[1]}><M>{b}</M></LineLabel>
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{α}^\circ</M></CornerLabel>
		{showβ ? <CornerLabel positions={[points[0], points[1], points[2]]} size={{ pixelDistance: labelSize }}><M>{β}</M></CornerLabel> : null}
	</DrawingFigure>
}

function getPoints(solution) {
	const { b, c, α } = solution
	const αRad = degreesToRadians(α.toNumber())
	return [
		new Vector(0, 0),
		new Vector(c.toNumber(), 0),
		new Vector(b.toNumber() * Math.cos(αRad), b.toNumber() * Math.sin(αRad)),
	]
}
