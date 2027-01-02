import { DrawingFigure, CornerLabel, Circle, Rectangle as SvgRectangle, Line, DistanceMarker, HtmlElement, Label, anchors } from '@step-wise/drawing'
import { LoadLabel, renderEngineeringDiagram, defaultForceLengthInPixels, defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
import { type Force } from '@step-wise/engineering-mechanics'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { Vector, Rectangle } from '@step-wise/geometry'
import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { integerRange } from '@step-wise/js-utils'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { loadNameToVariable, exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { Quantity } from '@step-wise/physics-core'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { sumOfMoments } from 'ui/eduContent/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

const distanceShift = 60
const rectangleMargin = 0.7

// Definition.
const definition = mechanicsExercises.equilibrium.calculateForceOrMoment.exercises.calculateForceOrMomentUseMomentsWithOnlyForces
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { angle, horizontal, FD } }: Content['Problem']) {
	return <>
		<Par>Een voorwerp wordt volgens onderstaande wijze met vier krachten belast. Het voorwerp staat stil. De diagonale kracht <M>F_D</M> (rood) heeft een hoek van <M>{angle}^\circ</M> ten opzichte van de verticaal, en de grootte is <M>F_D = {FD}.</M> Bereken de {horizontal ? 'horizontale' : 'verticale'} kracht <M>F_A</M> (geel).</Par>
		<Diagram />
		<StepInputArea>
			<QuantityInput fieldId="FA" prefix={<M>F_A=</M>} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bepaal een evenwichtsvergelijking om toe te passen zodat <M>F_B</M> en <M>F_C</M> geen effect hebben.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="method"  choices={[
					<>Krachtenevenwicht in horizontale richting.</>,
					<>Krachtenevenwicht in verticale richting.</>,
					<>Krachtenevenwicht in diagonale richting: in de richting van <M>F_D</M>.</>,
					<>Som van de momenten: om het snijpunt van de werklijnen van <M>F_A</M> en <M>F_D.</M></>,
					<>Som van de momenten: om het snijpunt van de werklijnen van <M>F_B</M> en <M>F_C.</M></>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Als we momenten bekijken om het snijpunt van de werklijnen van <M>F_B</M> en <M>F_C,</M> dan hebben <M>F_B</M> en <M>F_C</M> beiden een arm van nul. Ze vallen daarmee weg uit de evenwichtsvergelijking, wat precies is wat we willen bereiken.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Ontbind de kracht <M>F_D</M> in de componenten <M>F_(Dx)</M> en <M>F_(Dy).</M></Par>
			<Diagram decompose={true} />
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="FDx" prefix={<M>F_(Dx)=</M>} />
					<QuantityInput fieldId="FDy" prefix={<M>F_(Dy)=</M>} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { angle, FD, FDx, FDy } }: Content['Solution']) {
		return <Par>
			De gevraagde componenten volgen via
			<BMList>
				<BMPart>F_(Dx) = F_D \sin\left({angle}\right) = {FD.value} \cdot \sin\left({angle}\right) = {FDx}.</BMPart>
				<BMPart>F_(Dy) = F_D \cos\left({angle}\right) = {FD.value} \cdot \cos\left({angle}\right) = {FDy}.</BMPart>
			</BMList>
		</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Definieer punt <M>E</M> als het snijpunt van de werklijnen van krachten <M>F_B</M> en <M>F_C.</M> Pas momentenevenwicht om dit punt toe om <M>F_A</M> te berekenen.</Par>
			<Diagram decompose={true} showIntersection={true} />
			<StepInputArea>
				<QuantityInput fieldId="FA" prefix={<M>F_A=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { intersection, A, D, up, right, horizontal, isFAInPositiveDirection, FDx, FDy, rDx, rDy, rA, FA } }: Content['Solution']) {
		const FAPositive = (isFAInPositiveDirection === (horizontal ? (A.y > intersection.y) : (A.x < intersection.x)))
		const FDxPositive = (right === (D.y > intersection.y))
		const FDyPositive = (up === (D.x < intersection.x))

		return <Par>
			Als we momentenevenwicht toepassen om punt <M>E,</M> en met de klok mee als positieve richting gebruiken, dan vinden we
			<BM>{sumOfMoments('E', false)} {FAPositive ? '' : '-'} r_A F_A {FDxPositive ? '+' : '-'} r_(Dx) F_(Dx) {FDyPositive ? '+' : '-'} r_(Dy) F_(Dy) = 0.</BM>
			De oplossing volgt als
			<BM>F_A = \frac({FAPositive === FDxPositive ? '-' : ''} r_(Dx) F_(Dx) {FAPositive === FDyPositive ? '-' : '+'} r_(Dy) F_(Dy))(r_A) = \frac({FAPositive === FDxPositive ? '-' : ''} {rDx.value} \cdot {FDx.value} {FAPositive === FDyPositive ? '-' : '+'} {rDy.value} \cdot {FDy.value})({rA.value}) = {FA}.</BM>
			<Par>Hiermee is de gevraagde kracht berekend.</Par>
		</Par>
	},
}

function Diagram({ decompose = false, showIntersection = false }) {
	const scale = 50

	const { loads, loadNames, decomposedLoads, decomposedLoadNames, angle, intersection } = useExerciseSolution<Content['Solution']['solution']>()!
	const grid = integerRange(0, 4).map(x => integerRange(0, 4).map(y => new Vector(x, y))).flat()
	const rectangle = new Rectangle({ min: new Vector(-rectangleMargin, -rectangleMargin), max: new Vector(4 + rectangleMargin, 4 + rectangleMargin) })
	const force = loads[3] as Force
	const forceStart = force.position.subtract(Vector.fromPolar(force.relativeMagnitude * defaultForceLengthInPixels / scale, -force.angle))
	const lineEndpoint = new Vector(force.position.x, forceStart.y)

	return <DrawingFigure view={{ type: 'scale', points: [Vector.zero, new Vector(4, 4)], scale, margin: 70, yDirection: 'up' }}>
		<SvgRectangle corners={[rectangle.min, rectangle.max]} cornerRadius={0.2} fill="#aaccff" stroke="#777" />
		{grid.map((point, index) => <Circle key={index} center={point} fill="#777" radius={{ pixelDistance: 3 }} />)}

		{decompose ? null : <CornerLabel positions={[forceStart, force.position, lineEndpoint]} size={{ pixelDistance: 28 }}><M>{angle}^\circ</M></CornerLabel>}
		{decompose ? null : <Line positions={[force.position, lineEndpoint]} stroke="#777" />}

		{renderEngineeringDiagram((decompose ? decomposedLoads : loads).map((load, index) => ({
			...load,
			color: decompose
				? (index === 0 ? defaultEngineeringDiagramColors.input : index >= 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction)
				: (index === 0 ? defaultEngineeringDiagramColors.input : index === 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction),
		})))}
		{(decompose ? decomposedLoadNames : loadNames).map(({ load, name }, index) => <LoadLabel key={index} load={load}><M>{loadNameToVariable(name)}</M></LoadLabel>)}

		<HtmlElement anchor={anchors.left} position={{ position: new Vector(4, 0.5), pixelOffset: new Vector(distanceShift + 6, 0) }}><M>{new Quantity('1.0 m')}</M></HtmlElement>
		<DistanceMarker pixelOffset={new Vector(distanceShift, 0)} positions={[new Vector(4, 0), new Vector(4, 1)]} />

		{showIntersection ? <>
			<Circle center={intersection} fill="#000" radius={{ pixelDistance: 5 }} />
			<Label position={intersection} angle={-Math.PI / 4} distance={{ pixelDistance: 8 }}><M>E</M></Label>
		</> : null}
	</DrawingFigure>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: {
		fields: {
			method: {
				0: <>Nee. In dit geval komt <M>F_C</M> nog in je evenwichtsvergelijking voor.</>,
				1: <>Nee. In dit geval komt <M>F_B</M> nog in je evenwichtsvergelijking voor.</>,
				2: <>Nee. Zowel <M>F_B</M> als <M>F_C</M> hebben componenten in de richting van <M>F_D.</M> Ze vallen hiermee dus niet weg uit de evenwichtsvergelijking.</>,
				3: <>Nee. Als we momenten nemen om een punt op de werklijn van <M>F_A,</M> dan valt <M>F_A</M> weg uit de evenwichtsvergelijking. Dat is niet handig: we willen deze kracht juist berekenen!</>,
				4: <>Ja! Als we momenten nemen om dit punt, dan hebben <M>F_B</M> en <M>F_C</M> allebei een arm van nul, en vallen zo weg uit de evenwichtsvergelijking.</>,
			},
		},
	},
})
