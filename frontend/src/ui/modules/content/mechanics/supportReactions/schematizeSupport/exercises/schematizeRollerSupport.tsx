import { type DrawingView, DrawingFigure, SvgGroup as Group } from '@step-wise/drawing'
import { Beam, RollerSupport, DiagramLoad, defaultEngineeringDiagramColors as loadColors } from '@step-wise/engineering-diagrams'
import { type Load } from '@step-wise/engineering-mechanics'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { Vector, Line } from '@step-wise/geometry'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { degreesToRadians } from '@step-wise/js-utils'
import { exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'

import { Par } from 'ui/components'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

// Definition.
const definition = mechanicsExercises.supportReactions.schematizeSupport.exercises.schematizeRollerSupport
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem() {
	return <>
		<Par>Een balk is met een schuifverbinding aan een muur bevestigd, zoals hieronder weergegeven.</Par>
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
					<>Ja. Een schuifverbinding voorkomt beweging loodrecht op de muur. Dus er is een reactiekracht die die beweging voorkomt.</>,
					<>Ja. Een schuifverbinding laat beweging loodrecht op de muur toe. Dus er is een reactiekracht die die beweging veroorzaakt.</>,
					<>Nee. Een schuifverbinding voorkomt beweging loodrecht op de muur. Dus kan er geen reactiekracht zijn die een eventuele beweging veroorzaakt.</>,
					<>Nee. Een schuifverbinding laat beweging loodrecht op de muur toe. Dus kan er geen reactiekracht zijn die die beweging voorkomt.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een schuifverbinding voorkomt beweging loodrecht op de muur. Dus er is een reactiekracht die die beweging voorkomt.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bepaal of je een reactiekracht parallel aan het muuroppervlak moet tekenen.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="forceParallel"  choices={[
					<>Ja. Een schuifverbinding voorkomt beweging parallel aan de muur. Dus er is een reactiekracht die die beweging voorkomt.</>,
					<>Ja. Een schuifverbinding laat beweging parallel aan de muur toe. Dus er is een reactiekracht die die beweging veroorzaakt.</>,
					<>Nee. Een schuifverbinding voorkomt beweging parallel aan de muur. Dus kan er geen reactiekracht zijn die een eventuele beweging veroorzaakt.</>,
					<>Nee. Een schuifverbinding laat beweging parallel aan de muur toe. Dus kan er geen reactiekracht zijn die die beweging voorkomt.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een schuifverbinding laat beweging parallel aan de muur toe. Dus kan er geen reactiekracht zijn die die beweging voorkomt.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bepaal of je een reactiemoment moet tekenen.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="moment"  choices={[
					<>Ja. Een schuifverbinding voorkomt een draaibeweging. Dus er is een reactiemoment dat die draaiing voorkomt.</>,
					<>Ja. Een schuifverbinding laat een draaibeweging toe. Dus er is een reactiemoment dat die draaiing veroorzaakt.</>,
					<>Nee. Een schuifverbinding voorkomt een draaibeweging. Er is dus geen reactiemoment om een eventuele draaiing te veroorzaken.</>,
					<>Nee. Een schuifverbinding laat een draaibeweging toe. Er is dus geen reactiemoment om de draaiing te voorkomen.</>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Een schuifverbinding voorkomt een draaibeweging. Dus er is een reactiemoment dat die draaiing voorkomt.</Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Teken in het diagram een reactiekracht loodrecht op de muur en een reactiemoment.</Par>
			<StepInputArea>
				<Diagram isInputField={true} showSupports={false} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <>
			<Par>Het uiteindelijke diagram is als volgt.</Par>
			<Diagram isInputField={false} showSupports={false} showSolution={true} />
			<Par>Merk op dat het niet van invloed is of een krachtenpijl begint of juist eindigt in het betreffende punt. Ook maakt het niet uit waar de momentenpijl begint/eindigt.</Par>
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
		<RollerSupport position={points[0]!} angle={degreesToRadians(180 - wallRotation)} style={{ opacity: showSupports ? 1 : 0.1 }} />

		<Group clip>
			<Beam positions={[Vector.zero, Vector.fromPolar(3, degreesToRadians(wallRotation + beamRotation))]} />
		</Group>

		<Group>{loads.map((load, index) => <DiagramLoad key={index} load={load} color={loadColors.reaction} />)}</Group>
	</>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: {
		fields: {
			forcePerpendicular: {
				1: <>Nee. Hoezo zou de balk loodrecht op de muur kunnen bewegen?</>,
				2: <>Nee. Hoe zou een reactiekracht een beweging kunnen veroorzaken?</>,
				3: <>Nee. Hoezo zou de balk loodrecht op de muur kunnen bewegen?</>,
			},
			forceParallel: {
				0: <>Nee. Hoe is een schuifverbinding in staat om beweging parallel aan de muur te voorkomen?</>,
				1: <>Nee. Hoe zou een reactiekracht een beweging kunnen veroorzaken?</>,
				2: <>Nee. Hoe is een schuifverbinding in staat om beweging parallel aan de muur te voorkomen?</>,
			},
			moment: {
				1: <>Nee. Hoezo zou de balk kunnen draaien?</>,
				2: <>Nee. Hoe zou een reactiemoment een draaiing kunnen veroorzaken?</>,
				3: <>Nee. Hoezo zou de balk kunnen draaien?</>,
			},
		},
	},
})
