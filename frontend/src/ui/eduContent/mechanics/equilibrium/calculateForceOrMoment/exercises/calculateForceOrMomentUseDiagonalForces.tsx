import { DrawingFigure, Circle, Rectangle as SvgRectangle, DistanceMarker, HtmlElement, anchors } from '@step-wise/drawing'
import { LoadLabel, renderEngineeringDiagram, defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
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
const definition = mechanicsExercises.equilibrium.calculateForceOrMoment.exercises.calculateForceOrMomentUseDiagonalForces
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { horizontal, FD } }: Content['Problem']) {
	return <>
		<Par>Een voorwerp wordt volgens onderstaande wijze met vier krachten belast. Het voorwerp staat stil. Alle schuine krachten hebben een hoek van <M>45^\circ</M> ten opzichte van de verticaal. De {horizontal ? 'horizontale' : 'verticale'} kracht (rood) heeft een grootte van <M>F_D = {FD}.</M> Bereken de kracht <M>F_A</M> (geel).</Par>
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
		return <Par>De werklijnen van de krachten <M>F_B</M> en <M>F_C</M> zijn parallel: ze zijn allebei diagonaal onder dezelfde hoek. Deze werklijnen hebben dus geen snijpunt waar we momenten om zouden kunnen nemen. Maar als we alle krachten bekijken loodrecht op deze werklijnen, dan vallen zowel <M>F_B</M> als <M>F_C</M> weg uit de evenwichtsvergelijking. Deze richting is toevallig ook de richting waar <M>F_A</M> in staat. We bekijken dus het krachtenevenwicht in de richting van <M>F_A.</M></Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via de ontbinding in componenten de component <M>F_(Dl)</M> loodrecht op de werklijnen van <M>F_B</M> en <M>F_C.</M> (De parallelle component <M>F_(Dp)</M> is niet nodig.)</Par>
			<Diagram decompose={true} />
			<StepInputArea>
				<QuantityInput fieldId="FDl" prefix={<M>F_(Dl)=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { FD, FDl } }: Content['Solution']) {
		return <Par>
			Alle hoeken die hier spelen zijn <M>45^\circ.</M> We kunnen de loodrechte component dus vinden via <M>\sin\left(45\right),</M> via <M>\cos\left(45\right),</M> of via de factor <M>\frac(1)(2)\sqrt(2).</M> Met elk van deze methoden komen we uit op
			<BM>F_(Dl) = F_D \cdot \frac(1)(2)\sqrt(2) = {FD.value} \cdot \frac(1)(2)\sqrt(2) = {FDl}.</BM>
		</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Pas krachtenevenwicht toe langs de richting van <M>F_A</M> om <M>F_A</M> te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="FA" prefix={<M>F_A=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { up, right, FA } }: Content['Solution']) {
		return <Par>
			De evenwichtsvergelijking voor krachten in de richting langs <M>F_A</M> is
			<BM>{sumOfForces(up === right, right, true)} F_A - F_(Dl) = 0.</BM>
			De oplossing volgt als
			<BM>F_A = F_(Dl) = {FA}.</BM>
			Hiermee is de gevraagde kracht berekend.
		</Par>
	},
}

function Diagram({ decompose = false }) {
	const { loads, loadNames, decomposedLoads, decomposedLoadNames } = useExerciseSolution<Content['Solution']['solution']>()!
	const grid = integerRange(0, 4).map(x => integerRange(0, 4).map(y => new Vector(x, y))).flat()
	const rectangle = new Rectangle({ min: new Vector(-rectangleMargin, -rectangleMargin), max: new Vector(4 + rectangleMargin, 4 + rectangleMargin) })

	return <DrawingFigure view={{ type: 'scale', points: [Vector.zero, new Vector(4, 4)], scale: 50, margin: 70, yDirection: 'up' }}>
		<SvgRectangle corners={[rectangle.min, rectangle.max]} cornerRadius={0.2} fill="#aaccff" stroke="#777" />
		{grid.map((point, index) => <Circle key={index} center={point} fill="#777" radius={{ pixelDistance: 3 }} />)}

		{renderEngineeringDiagram((decompose ? decomposedLoads : loads).map((load, index) => ({
			...load,
			color: decompose
				? (index === 0 ? defaultEngineeringDiagramColors.input : index >= 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction)
				: (index === 0 ? defaultEngineeringDiagramColors.input : index === 3 ? defaultEngineeringDiagramColors.external : defaultEngineeringDiagramColors.reaction),
		})))}
		{(decompose ? decomposedLoadNames : loadNames).map(({ load, name }, index) => <LoadLabel key={index} load={load}><M>{loadNameToVariable(name)}</M></LoadLabel>)}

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
				0: <>Nee. Zowel kracht <M>F_B</M> als <M>F_C</M> hebben een horizontale component, en ze komen dan dus in je evenwichtsvergelijking voor.</>,
				1: <>Nee. Zowel kracht <M>F_B</M> als <M>F_C</M> hebben een verticale component, en ze komen dan dus in je evenwichtsvergelijking voor.</>,
				2: <>Ja! De krachten <M>F_B</M> en <M>F_C</M> zijn parallel. Als we krachten loodrecht op hun werklijn bekijken, dan vallen ze beiden weg.</>,
				3: <>Nee. Als we momenten nemen om een punt op de werklijn van <M>F_A,</M> dan valt <M>F_A</M> weg uit de evenwichtsvergelijking. Dat is niet handig: we willen deze kracht juist berekenen!</>,
				4: <>Nee. De krachten <M>F_B</M> en <M>F_C</M> zijn parallel: hun werklijnen hebben dus geen snijpunt.</>,
			},
		},
	},
})
