import { type DrawingView, DrawingFigure, SvgGroup as Group } from '@step-wise/drawing'
import { Beam, HingeSupport, DiagramLoad, defaultEngineeringDiagramColors as loadColors } from '@step-wise/engineering-diagrams'
import { type Load } from '@step-wise/engineering-mechanics'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { Vector, Line } from '@step-wise/geometry'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { degreesToRadians } from '@step-wise/js-utils'
import { exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'

import { Par } from 'ui/components'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

import { checkReactionForceDirections } from './feedback'

// Definition.
const definition = mechanicsExercises.supportReactions.schematizeSupport.exercises.schematizeHingeSupport
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem() {
	return <>
		<Par>Een balk is met een scharnierverbinding aan een muur bevestigd, zoals hieronder weergegeven.</Par>
		<Diagram isInputField={false} />
		<Par>We kunnen deze bevestiging schematiseren door de bevestiging weg te halen en te vervangen voor reactiekrachten/momenten. Teken de bijbehorende reactiekrachten/momenten.</Par>
		<StepInputArea>
			<Diagram isInputField={true} showSupports={false} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bepaal of je een reactiekracht loodrecht op het muuroppervlak moet tekenen.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="forcePerpendicular"  choices={[
					<>Ja. Een scharnierverbinding voorkomt beweging loodrecht op de muur. Dus er is een reactiekracht die die beweging voorkomt.</>,
					<>Ja. Een scharnierverbinding laat beweging loodrecht op de muur toe. Dus er is een reactiekracht die die beweging veroorzaakt.</>,
					<>Nee. Een scharnierverbinding voorkomt beweging loodrecht op de muur. Dus kan er geen reactiekracht zijn die een eventuele beweging veroorzaakt.</>,
					<>Nee. Een scharnierverbinding laat beweging loodrecht op de muur toe. Dus kan er geen reactiekracht zijn die die beweging voorkomt.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een scharnierverbinding voorkomt beweging loodrecht op de muur. Dus er is een reactiekracht die die beweging voorkomt.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bepaal of je een reactiekracht parallel aan het muuroppervlak moet tekenen.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="forceParallel"  choices={[
					<>Ja. Een scharnierverbinding voorkomt beweging parallel aan de muur. Dus er is een reactiekracht die die beweging voorkomt.</>,
					<>Ja. Een scharnierverbinding laat beweging parallel aan de muur toe. Dus er is een reactiekracht die die beweging veroorzaakt.</>,
					<>Nee. Een scharnierverbinding voorkomt beweging parallel aan de muur. Dus kan er geen reactiekracht zijn die een eventuele beweging veroorzaakt.</>,
					<>Nee. Een scharnierverbinding laat beweging parallel aan de muur toe. Dus kan er geen reactiekracht zijn die die beweging voorkomt.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een scharnierverbinding voorkomt beweging parallel aan de muur. Dus er is een reactiekracht die die beweging voorkomt.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bepaal of je een reactiemoment moet tekenen.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="moment"  choices={[
					<>Ja. Een scharnierverbinding voorkomt een draaibeweging. Dus er is een reactiemoment dat die draaiing voorkomt.</>,
					<>Ja. Een scharnierverbinding laat een draaibeweging toe. Dus er is een reactiemoment dat die draaiing veroorzaakt.</>,
					<>Nee. Een scharnierverbinding voorkomt een draaibeweging. Er is dus geen reactiemoment om een eventuele draaiing te veroorzaken.</>,
					<>Nee. Een scharnierverbinding laat een draaibeweging toe. Er is dus geen reactiemoment om de draaiing te voorkomen.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een scharnierverbinding laat een draaibeweging toe. Er is dus geen reactiemoment om de draaiing te voorkomen.</Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Teken in het diagram een reactiekracht loodrecht op de muur en een reactiekracht parallel aan de muur.</Par>
			<StepInputArea>
				<Diagram isInputField={true} showSupports={false} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <>
			<Par>Het uiteindelijke diagram is als volgt.</Par>
			<Diagram isInputField={false} showSupports={false} showSolution={true} />
			<Par>Er zijn ook andere oplossingen die OK zijn. Denk aan een horizontale en een verticale kracht, of een kracht langs de balk en een kracht loodrecht op de balk. Ook is het niet van invloed of een krachtenpijl begint of juist eindigt in het betreffende punt. Zolang er twee reactiekrachten (niet in dezelfde richting, en bij sterke voorkeur loodrecht op elkaar) zijn zonder reactiemoment is het werkbaar.</Par>
		</>
	},
}

function Diagram({ isInputField = false, showSupports = true, showSolution = false }) {
	const { wallRotation, beamRotation, points, loads } = useExerciseSolution<Content['Solution']['solution']>()!

	// Define the transformation.
	const view: DrawingView = { type: 'scale', points, scale: 70, margin: 100, yDirection: 'up' }

	// Get all the required components.
	const loadsToDisplay = showSolution ? loads : []
	const schematics = <Schematics showSupports={showSupports} loads={loadsToDisplay} />

	// Set up either a diagram or an input field with said diagram.
	const A = points[0]!
	const snappers = [A, Line.fromPointAndAngle(A, degreesToRadians(wallRotation)), Line.fromPointAndAngle(A, degreesToRadians(wallRotation + 90)), Line.fromPointAndAngle(A, degreesToRadians(wallRotation + beamRotation)), Line.fromPointAndAngle(A, degreesToRadians(wallRotation + beamRotation + 90))]
	return isInputField ?
		<FreeBodyDiagramInput fieldId="loads" view={view} snappers={snappers} allowedPoints={Array.isArray(points) ? points : Object.values(points)}>{schematics}</FreeBodyDiagramInput> :
		<DrawingFigure view={view}>{schematics}</DrawingFigure>
}

function Schematics({ loads, showSupports = true }: { loads: Load[], showSupports?: boolean }) {
	const { points, wallRotation, beamRotation } = useExerciseSolution<Content['Solution']['solution']>()!

	return <>
		<Group clip>
			<Beam positions={[Vector.zero, Vector.fromPolar(3, degreesToRadians(wallRotation + beamRotation))]} />
		</Group>

		<HingeSupport position={points[0]!} angle={degreesToRadians(180 - wallRotation)} style={{ opacity: showSupports ? 1 : 0.1 }} />

		<Group>{loads.map((load, index) => <DiagramLoad key={index} load={load} color={loadColors.reaction} />)}</Group>
	</>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: {
		fields: {
			loads: [checkReactionForceDirections],
			forcePerpendicular: {
				1: <>Nee. Hoezo zou de balk kunnen bewegen?</>,
				2: <>Nee. Hoe zou een reactiekracht een beweging kunnen veroorzaken?</>,
				3: <>Nee. Hoezo zou de balk kunnen bewegen?</>,
			},
			forceParallel: {
				1: <>Nee. Hoezo zou de balk kunnen bewegen?</>,
				2: <>Nee. Hoe zou een reactiekracht een beweging kunnen veroorzaken?</>,
				3: <>Nee. Hoezo zou de balk kunnen bewegen?</>,
			},
			moment: {
				0: <>Nee. Hoe is een scharnier in staat om draaiing te voorkomen?</>,
				1: <>Nee. Hoe zou een reactiemoment een draaiing kunnen veroorzaken?</>,
				2: <>Nee. Hoe is een scharnier in staat om draaiing te voorkomen?</>,
			},
		},
	},
})
