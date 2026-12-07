import React from 'react'

import { Transformation, Vector } from '@step-wise/geometry'
import { expressionComparisons } from '@step-wise/cas'
import { M, BM } from '@step-wise/math-display'

import { Par } from 'ui/components'
import { DrawingFigure, Polygon, RightAngle, CornerLabel, LineLabel } from '@step-wise/drawing'
import { InputSpace } from 'ui/form'
import { MultipleChoice, ExpressionInput, EquationInput } from 'ui/inputs'
import { StepExercise, useExerciseData, useSolution, getFieldInputFeedback, getMCFeedback } from 'ui/eduTools'

const ruleNames = ['SOS', 'CAS', 'TOA']
const funcNames = ['sinus', 'cosinus', 'tangens']
const sides = ['aanliggende', 'overstaande', 'schuine']

export default function Exercise() {
	return <StepExercise Problem={Problem} steps={steps} getFeedback={getFeedback} />
}

const Problem = (parameters) => {
	const { beta } = parameters
	const { a, b, c, notGiven } = useSolution()

	return <>
		<Par>Gegeven is de onderstaande driehoek met zijden <M>{notGiven === 0 ? b : a}</M> en <M>{notGiven === 2 ? b : c}.</M> Bereken de hoek <M>{beta}.</M> Werk in graden en geef je antwoord in wiskundige notatie.</Par>
		<ExerciseFigure />
		<InputSpace>
			<ExpressionInput id="ans" prelabel={<M>{beta}=</M>} size="s" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.numeric} />
		</InputSpace>
	</>
}

const steps = [
	{
		Problem: () => {
			return <>
				<Par>Bekijk, vanuit de hoek gezien, welke zijden gegeven zijn. Bepaal hiermee de te gebruiken regel.</Par>
				<InputSpace>
					<MultipleChoice id="rule" choices={funcNames.map((funcName, index) => <>Gebruik de {funcName} met behulp van {ruleNames[index]}.</>)} />
				</InputSpace>
			</>
		},
		Solution: ({ notGiven, rule }) => {
			return <Par>Vanuit de hoek gezien zijn de {notGiven === 1 ? sides[0] : sides[1]} en de {notGiven === 2 ? sides[0] : sides[1]} zijden gegeven. Dit betekent dat {ruleNames[rule]} van toepassing is en we dus de {funcNames[rule]} gaan gebruiken.</Par>
		},
	},
	{
		Problem: (parameters) => {
			const { beta } = parameters
			return <>
				<Par>Pas de betreffende regel letterlijk toe op de gegeven driehoek met hoek <M>{parameters.beta}.</M> Noteer de vergelijking.</Par>
				<InputSpace>
					<EquationInput id="equation" settings={EquationInput.settings.basicTrigonometryInDegrees} validate={EquationInput.validation.validWithVariables(beta)} />
				</InputSpace>
			</>
		},
		Solution: ({ notGiven, rule, a, b, c, equation }) => {
			return <Par>We gebruiken {ruleNames[rule]}. De {notGiven === 1 ? <>{sides[0]} zijde is <M>{a}</M></> : <>{sides[1]} zijde is <M>{b}</M></>} en de {notGiven === 2 ? <>{sides[0]} zijde is <M>{a}.</M></> : <>{sides[2]} zijde is <M>{c}.</M></>} De {ruleNames[rule]}-regel zegt nu direct dat <BM>{equation}.</BM></Par>
		},
	},
	{
		Problem: (parameters) => {
			const { beta } = parameters
			return <>
				<Par>Los de vergelijking op voor <M>{beta}.</M> Gebruik wiskundige notatie: je mag eventuele functies als sin/cos/tan in je antwoord laten staan.</Par>
				<InputSpace>
					<Par>
						<ExpressionInput id="ans" prelabel={<M>{beta}=</M>} size="s" settings={ExpressionInput.settings.basicTrigonometryInDegrees} validate={ExpressionInput.validation.numeric} />
					</Par>
				</InputSpace>
			</>
		},
		Solution: (parameters) => {
			const { beta } = parameters
			const { rule, ansRaw, ans, canSimplifyAns } = useSolution()
			return <Par>Om <M>{beta}</M> op te lossen nemen we van beide kanten de omgekeerde {funcNames[rule]} (de arc{funcNames[rule]}). Hiermee krijgen we <BM>{beta} = {ansRaw}.</BM>{canSimplifyAns ? <>Dit kan eventueel (niet verplicht) nog verder vereenvoudigd worden tot <BM>{beta} = {ans}{ans.isInteger() ? `^\\circ` : ``}.</BM></> : null}</Par>
		},
	},
]

function getFeedback(exerciseData) {
	const { solution } = exerciseData
	const { rule, notGiven } = solution

	// Determine MC feedback text in various cases.
	const text = ruleNames.map((ruleName, index) => index === rule ? <>Klopt. De {notGiven === 1 ? sides[0] : sides[1]} en {notGiven === 2 ? sides[0] : sides[2]} zijden zijn gegeven, en dus gebruik je {ruleName}.</> : <>Nee. De {sides[notGiven]} zijde is niet gegeven, en dus kun je {ruleName} hier niet direct gebruiken.</>)

	// Set up feedback checks for the ans field.
	const hasNoArcFunction = (input, correct, solution, isCorrect) => !isCorrect && !input.isInverseTrigonometricFunction() && <>Je zit nog niet in de buurt. Er werd een antwoord verwacht met een omgekeerde sinus/cosinus/tangens.</>
	const hasWrongArcFunction = (input, correct, solution, isCorrect) => !isCorrect && input.subtype !== correct.subtype && <>Je hebt niet de juiste goniometrische functie (sinus/cosinus/tangens) gebruikt.</>
	const ansRemaining = (input, correct, solution, isCorrect) => !isCorrect && <>Je hebt de juiste goniometrische functie, maar erbinnen gaat iets mis. Heb je wel de juiste zijden door elkaar gedeeld?</>
	const ansChecks = [hasNoArcFunction, hasWrongArcFunction, ansRemaining]

	// Set up feedback checks for the equation field.
	const hasNoFunction = (input, correct, solution, isCorrect) => !isCorrect && !input.left.isTrigonometricFunction() && <>Aan de linkerkant wordt een goniometrische functie (sinus/cosinus/tangens) verwacht. Kijk nog eens goed naar hoe je de betreffende regel toepast.</>
	const hasWrongFunction = (input, correct, solution, isCorrect) => !isCorrect && input.left.subtype !== correct.left.subtype && <>Je hebt aan de linkerkant niet de juiste goniometrische functie (sinus/cosinus/tangens) gebruikt. Kijk nog eens goed naar welke regel je toepast.</>
	const hasWrongLeft = (input, correct, { beta }, isCorrect) => !isCorrect && !expressionComparisons.areEquivalent(input.left, correct.left) && <>Je moet aan de linkerkant binnenin de functie simpelweg de hoek <M>{beta}</M> gebruiken.</>
	const equationRemaining = (input, correct, solution, isCorrect) => !isCorrect && <>De linkerkant klopt, maar de rechterkant is niet correct. Heb je wel de juiste zijden door elkaar gedeeld?</>
	const equationChecks = [hasNoFunction, hasWrongFunction, hasWrongLeft, equationRemaining]

	return {
		...getMCFeedback(exerciseData, { rule: text }),
		...getFieldInputFeedback(exerciseData, { ans: ansChecks, equation: equationChecks }),
	}
}

function ExerciseFigure() {
	const { parameters } = useExerciseData()
	const solution = useSolution()
	const points = getPoints(solution)
	const { rotation, reflection, a, b, c, notGiven } = solution

	// Define the transformation.
	let pretransform = Transformation.fromRotation(rotation)
	if (reflection) pretransform = Transformation.fromHyperplaneReflection(Vector.getUnitVector(0, 2)).then(pretransform)
	const labelSize = 26

	// Render the figure.
	return <DrawingFigure view={{ type: 'fit', contentTransform: pretransform, points, maxWidth: 300, maxHeight: 300, margin: 20 }}>
		<Polygon positions={points} style={{ fill: '#aaccff' }} />
		<RightAngle positions={points} size={{ pixelDistance: 10 }} />

		{notGiven === 0 ? null : <LineLabel positions={[points[0], points[1]]} oppositeTo={points[2]}><M>{a}</M></LineLabel>}
		{notGiven === 1 ? null : <LineLabel positions={[points[1], points[2]]} oppositeTo={points[0]}><M>{b}</M></LineLabel>}
		{notGiven === 2 ? null : <LineLabel positions={[points[0], points[2]]} oppositeTo={points[1]}><M>{c}</M></LineLabel>}
		<CornerLabel positions={[points[2], points[0], points[1]]} size={{ pixelDistance: labelSize }}><M>{parameters.beta}</M></CornerLabel>
	</DrawingFigure>
}

function getPoints(solution) {
	const { a, b } = solution
	return [
		new Vector(a.toNumber(), 0),
		new Vector(0, 0),
		new Vector(0, b.toNumber()),
	]
}
