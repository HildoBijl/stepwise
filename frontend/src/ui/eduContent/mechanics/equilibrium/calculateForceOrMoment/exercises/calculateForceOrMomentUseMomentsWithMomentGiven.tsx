import { DrawingFigure, CornerLabel, Circle, Rectangle as SvgRectangle, Line, DistanceMarker, HtmlElement, Label, anchors } from '@step-wise/drawing'
import { LoadLabel, renderEngineeringDiagram, defaultForceLengthInPixels, defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
import { type Force } from '@step-wise/engineering-mechanics'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { Vector, Rectangle } from '@step-wise/geometry'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { integerRange } from '@step-wise/js-utils'
import { M, BM } from '@step-wise/math-display'
import { loadNameToVariable, exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { Quantity } from '@step-wise/physics-core'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { sumOfMoments } from 'ui/eduContent/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

const distanceShift = 60
const rectangleMargin = 0.7

// Definition.
const definition = mechanicsExercises.equilibrium.calculateForceOrMoment.exercises.calculateForceOrMomentUseMomentsWithMomentGiven
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { angle, MD } }: Content['Problem']) {
	return <>
		<Par>Een voorwerp wordt volgens onderstaande wijze met drie krachten en een moment belast. Het voorwerp staat stil. Het moment (rood) heeft een grootte van <M>M_D = {MD}.</M> De diagonale kracht <M>F_A</M> (geel) heeft een hoek van <M>{angle}^\circ</M> ten opzichte van de verticaal en de diagonale kracht <M>F_C</M> (blauw) staat onder een hoek van <M>45^\circ.</M> Bereken <M>F_A.</M></Par>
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
					<>Krachtenevenwicht in diagonale richting: in de richting van <M>F_A</M>.</>,
					<>Som van de momenten: om het punt waar het moment <M>M_D</M> aangrijpt.</>,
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
			<Par>Definieer punt <M>E</M> als het snijpunt van de werklijnen van krachten <M>F_B</M> en <M>F_C.</M> Pas momentenevenwicht om dit punt toe om de verticale component <M>F_(Ay)</M> te berekenen.</Par>
			<Diagram decompose={true} showIntersection={true} />
			<StepInputArea>
				<QuantityInput fieldId="FAy" prefix={<M>F_(Ay)=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { clockwise, MD, rAy, FAy } }: Content['Solution']) {

		return <Par>
			Als we momentenevenwicht toepassen om punt <M>E,</M> en met de klok mee als positieve richting gebruiken, dan vinden we
			<BM>{sumOfMoments('E', false)} {clockwise ? '-' : ''} r_(Ay) F_(Ay) {clockwise ? '+' : '-'} M_D = 0.</BM>
			De oplossing volgt als
			<BM>F_(Ay) = \frac(M_D)(r_(Ay)) = \frac({MD.value})({rAy.value}) = {FAy}.</BM>
			<Par>Hiermee is de gevraagde kracht berekend.</Par>
		</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de ontbinding in componenten de kracht <M>F_A.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="FA" prefix={<M>F_A=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { angle, FAy, FA } }: Content['Solution']) {
		return <Par>
			De schuine kracht <M>F_A</M> volgt via de aanliggende zijde <M>F_(Ay)</M> als
			<BM>F_A = \frac(F_(Ay))(\cos\left({angle}\right)) = \frac({FAy.value})(\cos\left({angle}\right)) = {FA}.</BM>
			Hiermee is de gevraagde kracht berekend.
		</Par>
	},
}

function Diagram({ decompose = false, showIntersection = false }) {
	const scale = 50

	const { loads, loadNames, decomposedLoads, decomposedLoadNames, angle, intersection } = useExerciseSolution<Content['Solution']['solution']>()!
	const grid = integerRange(0, 4).map(x => integerRange(0, 4).map(y => new Vector(x, y))).flat()
	const rectangle = new Rectangle({ min: new Vector(-rectangleMargin, -rectangleMargin), max: new Vector(4 + rectangleMargin, 4 + rectangleMargin) })
	const force1 = loads[0] as Force
	const forceStart1 = force1.position.subtract(Vector.fromPolar(force1.relativeMagnitude * defaultForceLengthInPixels / scale, -force1.angle))
	const lineEndpoint1 = new Vector(force1.position.x, forceStart1.y)
	const force2 = loads[2] as Force
	const forceStart2 = force2.position.subtract(Vector.fromPolar(force2.relativeMagnitude * defaultForceLengthInPixels / scale, -force2.angle))
	const lineEndpoint2 = new Vector(force2.position.x, forceStart2.y)

	return <DrawingFigure view={{ type: 'scale', points: [Vector.zero, new Vector(4, 4)], scale, margin: 70, yDirection: 'up' }}>
		<SvgRectangle corners={[rectangle.min, rectangle.max]} cornerRadius={0.2} fill="#aaccff" stroke="#777" />
		{grid.map((point, index) => <Circle key={index} center={point} fill="#777" radius={{ pixelDistance: 3 }} />)}

		{renderEngineeringDiagram((decompose ? decomposedLoads : loads).map((load, index) => ({
			...load,
			color: decompose
				? (index <= 1 ? defaultEngineeringDiagramColors.input : index === 4 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction)
				: (index === 0 ? defaultEngineeringDiagramColors.input : index === 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction),
		})))}
		{(decompose ? decomposedLoadNames : loadNames).map(({ load, name }, index) => <LoadLabel key={index} load={load}><M>{loadNameToVariable(name)}</M></LoadLabel>)}

		{decompose ? null : <>
			<CornerLabel positions={[forceStart1, force1.position, lineEndpoint1]} size={{ pixelDistance: 28 }}><M>{angle}^\circ</M></CornerLabel>
			<Line positions={[force1.position, lineEndpoint1]} stroke="#777" />
		</>}

		{showIntersection ? <>
			<Label position={intersection} angle={-Math.PI / 4} distance={{ pixelDistance: 8 }}><M>E</M></Label>
			<Circle center={intersection} fill="#000" radius={{ pixelDistance: 5 }} />
		</> : null}

		<HtmlElement anchor={anchors.left} position={{ position: new Vector(4, 0.5), pixelOffset: new Vector(distanceShift + 6, 0) }}><M>{new Quantity('1.0 m')}</M></HtmlElement>
		<DistanceMarker pixelOffset={new Vector(distanceShift, 0)} positions={[new Vector(4, 0), new Vector(4, 1)]} />

		<CornerLabel positions={[forceStart2, force2.position, lineEndpoint2]} size={{ pixelDistance: 28 }}><M>45^\circ</M></CornerLabel>
		<Line positions={[force2.position, lineEndpoint2]} stroke="#777" />
	</DrawingFigure>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: {
		fields: {
			method: {
				0: <>Nee. In dit geval komt <M>F_C</M> nog in je evenwichtsvergelijking voor, want deze heeft een horizontale component.</>,
				1: <>Nee. In dit geval komen <M>F_B</M> en <M>F_C</M> allebei nog in je evenwichtsvergelijking voor.</>,
				2: <>Nee. Zowel <M>F_B</M> als <M>F_C</M> hebben componenten in de richting van <M>F_A.</M> Ze vallen hiermee dus niet weg uit de evenwichtsvergelijking.</>,
				3: <>Nee. Als we dit punt pakken, dan vallen <M>F_B</M> en <M>F_C</M> niet beiden weg uit de momentenvergelijking.</>,
				4: <>Ja! Als we momenten nemen om dit punt, dan hebben <M>F_B</M> en <M>F_C</M> allebei een arm van nul, en vallen zo weg uit de evenwichtsvergelijking.</>,
			},
		},
	},
})
