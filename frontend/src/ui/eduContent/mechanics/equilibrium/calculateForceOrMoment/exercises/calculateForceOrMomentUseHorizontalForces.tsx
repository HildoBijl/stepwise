import { DrawingFigure, CornerLabel, Circle, Rectangle as SvgRectangle, Line, DistanceMarker, HtmlElement, anchors } from '@step-wise/drawing'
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
import { sumOfForces } from 'ui/eduContent/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

const distanceShift = 60
const rectangleMargin = 0.7

// Definition.
const definition = mechanicsExercises.equilibrium.calculateForceOrMoment.exercises.calculateForceOrMomentUseHorizontalForces
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { angle, FD } }: Content['Problem']) {
	return <>
		<Par>Een voorwerp wordt volgens onderstaande wijze met drie krachten en een moment belast. Het voorwerp staat stil. De diagonale kracht <M>F_D</M> (rood) heeft een hoek van <M>{angle}^\circ</M> ten opzichte van de verticaal, en de grootte is <M>F_D = {FD}.</M> Bereken de horizontale kracht <M>F_A</M> (geel).</Par>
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
			<Par>Bepaal een evenwichtsvergelijking om toe te passen zodat <M>F_B</M> en <M>M_C</M> geen effect hebben.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="method"  choices={[
					<>Krachtenevenwicht in horizontale richting.</>,
					<>Krachtenevenwicht in verticale richting.</>,
					<>Krachtenevenwicht in diagonale richting: in de richting van <M>F_D</M>.</>,
					<>Som van de momenten: om het punt waar het moment <M>M_C</M> aangrijpt.</>,
					<>Som van de momenten: om het snijpunt van de werklijnen van <M>F_A</M> en <M>F_B.</M></>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Om het moment <M>M_C</M> geen effect te laten hebben moeten we een krachtenevenwicht toepassen: bij een momentenevenwicht speelt hij immers altijd mee. Om vervolgens ook de kracht <M>F_B</M> geen effect te laten hebben, moeten we krachten loodrecht op <M>F_B</M> bekijken. Omdat <M>F_B</M> verticaal is, bekijken we dus het krachtenevenwicht in horizontale richting.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via de ontbinding in componenten de horizontale component <M>F_(Dx)</M> van <M>F_D.</M></Par>
			<Diagram decompose={true} />
			<StepInputArea>
				<QuantityInput fieldId="FDx" prefix={<M>F_(Dx)=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { angle, FD, FDx } }: Content['Solution']) {
		return <Par>
			De horizontale component <M>F_(Dx)</M> van kracht <M>F_D</M> volgt als overstaande zijde van de hoek van <M>{angle}^\circ</M> als
			<BM>F_(Dx) = F_D \sin\left({angle}\right) = {FD.value} \cdot \sin\left({angle}\right) = {FDx}.</BM>
		</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Pas krachtenevenwicht in de horizontale richting toe om <M>F_A</M> te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="FA" prefix={<M>F_A=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { right, FA } }: Content['Solution']) {
		return <Par>
			De evenwichtsvergelijking voor krachten in horizontale richting is
			<BM>{sumOfForces(false)} {right ? '' : '-'} F_A {right ? '-' : '+'} F_(Dx) = 0.</BM>
			De oplossing volgt als
			<BM>F_A = F_(Dx) = {FA}.</BM>
			Hiermee is de gevraagde kracht berekend.
		</Par>
	},
}

function Diagram({ decompose = false }) {
	const scale = 50

	const { loads, loadNames, decomposedLoads, decomposedLoadNames, angle } = useExerciseSolution<Content['Solution']['solution']>()!
	const grid = integerRange(0, 4).map(x => integerRange(0, 4).map(y => new Vector(x, y))).flat()
	const rectangle = new Rectangle({ min: new Vector(-rectangleMargin, -rectangleMargin), max: new Vector(4 + rectangleMargin, 4 + rectangleMargin) })
	const force = loads[3] as Force
	const forceStart = force.position.subtract(Vector.fromPolar(force.relativeMagnitude * defaultForceLengthInPixels / scale, -force.angle))
	const lineEndpoint = new Vector(force.position.x, forceStart.y)
	const displayedLoads = decompose ? decomposedLoads : loads

	return <DrawingFigure view={{ type: 'scale', points: [Vector.zero, new Vector(4, 4)], scale, margin: 70, yDirection: 'up' }}>
		<SvgRectangle corners={[rectangle.min, rectangle.max]} cornerRadius={0.2} fill="#aaccff" stroke="#777" />
		{grid.map((point, index) => <Circle key={index} center={point} fill="#777" radius={{ pixelDistance: 3 }} />)}

		{renderEngineeringDiagram(displayedLoads.map((load, index) => ({
			...load,
			color: decompose
				? (index === 0 ? defaultEngineeringDiagramColors.input : index >= 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction)
				: (index === 0 ? defaultEngineeringDiagramColors.input : index === 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction),
		})))}
		{(decompose ? decomposedLoadNames : loadNames).map(({ load, name }, index) => <LoadLabel key={index} load={load}><M>{loadNameToVariable(name)}</M></LoadLabel>)}

		<HtmlElement anchor={anchors.left} position={{ position: new Vector(4, 0.5), pixelOffset: new Vector(distanceShift + 6, 0) }}><M>{new Quantity('1.0 m')}</M></HtmlElement>
		<DistanceMarker pixelOffset={new Vector(distanceShift, 0)} positions={[new Vector(4, 0), new Vector(4, 1)]} />

		{decompose ? null : <>
			<CornerLabel positions={[forceStart, force.position, lineEndpoint]} size={{ pixelDistance: 28 }}><M>{angle}^\circ</M></CornerLabel>
			<Line positions={[force.position, lineEndpoint]} stroke="#777" />
		</>}
	</DrawingFigure>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: {
		fields: {
			method: {
				0: <>Ja! Als we krachten in de horizontale richting bekijken, dan valt zowel <M>F_B</M> weg (want geen horizontale component) als <M>M_C</M> (want geen kracht).</>,
				1: <>Nee. In dit geval komt <M>F_B</M> in je evenwichtsvergelijking voor.</>,
				2: <>Nee. Als je <M>F_B</M> zou ontbinden langs de richting van <M>F_D,</M> dan heeft het nog steeds een component. De kracht valt daarmee dus niet weg uit de vergelijking.</>,
				3: <>Nee. Bij een momentenevenwicht heeft <M>M_C</M> een effect, en valt hij dus niet uit de vergelijking. Ook veroorzaakt kracht <M>F_B</M> dan ook nog een moment.</>,
				4: <>Nee. Als we dit doen, dan valt de kracht <M>F_A</M> weg uit onze vergelijking, terwijl we die juist willen berekenen! Ook valt <M>M_C</M> niet weg, terwijl we die niet hoeven te weten.</>,
			},
		},
	},
})
