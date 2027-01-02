import { DrawingFigure, CornerLabel, Circle, Rectangle as SvgRectangle, Line, DistanceMarker, HtmlElement, anchors } from '@step-wise/drawing'
import { LoadLabel, DiagramLoad, defaultForceLengthInPixels, defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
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
import { sumOfForces } from 'ui/modules/content/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

const distanceShift = 60
const rectangleMargin = 0.7

// Definition.
const definition = mechanicsExercises.equilibrium.calculateForceOrMoment.exercises.calculateForceOrMomentUseVerticalForces
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { angle, FD } }: Content['Problem']) {
	return <>
		<Par>Een voorwerp wordt volgens onderstaande wijze met vier krachten belast. Het voorwerp staat stil. De verticale kracht (rood) heeft een grootte van <M>F_D = {FD}.</M> De diagonale kracht <M>F_A</M> (geel) heeft een hoek van <M>{angle}^\circ</M> ten opzichte van de verticaal. Bereken <M>F_A.</M></Par>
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
					<>Som van de momenten: om het snijpunt van de werklijnen van <M>F_A</M> en <M>F_D.</M></>,
					<>Som van de momenten: om het snijpunt van de werklijnen van <M>F_B</M> en <M>F_C.</M></>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Als we krachten in de verticale richting bekijken, dan vallen de horizontale krachten <M>F_B</M> en <M>F_C</M> weg.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Pas krachtenevenwicht in de verticale richting toe om de verticale component <M>F_(Ay)</M> te berekenen.</Par>
			<Diagram decompose={true} />
			<StepInputArea>
				<QuantityInput fieldId="FAy" prefix={<M>F_(Ay)=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { FAy, up } }: Content['Solution']) {
		return <Par>
			De evenwichtsvergelijking voor krachten in verticale richting is
			<BM>{sumOfForces(true)} {up ? '-' : ''} F_(Ay) {up ? '+' : '-'} F_D = 0.</BM>
			De oplossing volgt als
			<BM>F_(Ay) = F_D = {FAy}.</BM>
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

function Diagram({ decompose = false }) {
	const scale = 50

	const { loads, loadNames, decomposedLoads, decomposedLoadNames, angle } = useExerciseSolution<Content['Solution']['solution']>()!
	const grid = integerRange(0, 4).map(x => integerRange(0, 4).map(y => new Vector(x, y))).flat()
	const rectangle = new Rectangle({ min: new Vector(-rectangleMargin, -rectangleMargin), max: new Vector(4 + rectangleMargin, 4 + rectangleMargin) })
	const force = loads[0] as Force
	const forceEndpoint = force.position.subtract(Vector.fromPolar(force.relativeMagnitude * defaultForceLengthInPixels / scale, -force.angle))
	const lineEndpoint = new Vector(force.position.x, forceEndpoint.y)

	return <DrawingFigure view={{ type: 'scale', points: [Vector.zero, new Vector(4, 4)], scale, margin: 70, yDirection: 'up' }}>
		<SvgRectangle corners={[rectangle.min, rectangle.max]} cornerRadius={0.2} fill="#aaccff" stroke="#777" />
		{grid.map((point, index) => <Circle key={index} center={point} fill="#777" radius={{ pixelDistance: 3 }} />)}

		{decompose ? null : <>
			<CornerLabel positions={[forceEndpoint, force.position, lineEndpoint]} size={{ pixelDistance: 28 }}><M>{angle}^\circ</M></CornerLabel>
			<Line positions={[force.position, lineEndpoint]} stroke="#777" />
		</>}

		{(decompose ? decomposedLoadNames : loadNames).map(({ load, name }, index) => <LoadLabel key={index} load={load}><M>{loadNameToVariable(name)}</M></LoadLabel>)}
		{decompose ?
			decomposedLoads.map((load, index) => <DiagramLoad key={index} load={load} color={index <= 1 ? defaultEngineeringDiagramColors.input : index === 4 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction} />) :
			loads.map((load, index) => <DiagramLoad key={index} load={load} color={index === 0 ? defaultEngineeringDiagramColors.input : index === 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction} />)
		}

		<HtmlElement anchor={anchors.left} position={{ position: new Vector(4, 0.5), pixelOffset: new Vector(distanceShift + 6, 0) }}><M>{new Quantity('1.0 m')}</M></HtmlElement>
		<DistanceMarker pixelOffset={new Vector(distanceShift, 0)} positions={[new Vector(4, 0), new Vector(4, 1)]} />
	</DrawingFigure>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: {
		fields: {
			method: {
				0: <>Nee. In dit geval komen <M>F_B</M> en <M>F_C</M> in je evenwichtsvergelijking voor.</>,
				1: <>Ja! Omdat <M>F_B</M> en <M>F_C</M> beiden horizontaal zijn, vallen ze weg als we krachten in verticale richting bekijken.</>,
				2: <>Nee. Als je <M>F_B</M> en <M>F_C</M> zou ontbinden langs de richting van <M>F_A,</M> dan hebben ze allebei nog steeds een component. Ze vallen dan niet weg.</>,
				3: <>Nee. Als we momenten nemen om een punt op de werklijn van <M>F_A,</M> dan valt <M>F_A</M> weg uit de evenwichtsvergelijking. Dat is niet handig: we willen deze kracht juist berekenen!</>,
				4: <>Nee. De krachten <M>F_B</M> en <M>F_C</M> zijn parallel: hun werklijnen zijn allebei horizontale lijnen en hebben dus geen snijpunt.</>,
			},
		},
	},
})
