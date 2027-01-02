import { useTheme } from '@mui/material/styles'
import { Fragment } from 'react'

import { type DrawingView, DrawingFigure, SvgGroup as Group, HtmlElement as Element, DistanceMarker as Distance } from '@step-wise/drawing'
import { Beam, FixedSupport, AdjacentFixedSupport, HingeSupport, HalfHingeSupport, RollerSupport, AdjacentRollerSupport, RollerHingeSupport, RollerHalfHingeSupport, DiagramLoad, defaultEngineeringDiagramColors as loadColors } from '@step-wise/engineering-diagrams'
import { type Load, isLoadAtPoint } from '@step-wise/engineering-mechanics'
import { Vector } from '@step-wise/geometry'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'
import { Quantity } from '@step-wise/physics-core'

import { Par } from 'ui/components'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

const distanceShift = 70
const supportNames = ['inklemming', 'scharnierverbinding', 'schuifverbinding', 'scharnierende schuifverbinding']
const supportExplanation = [
	<>De bevestiging is een inklemming: deze voorkomt beweging loodrecht op de muur, parallel aan de muur en draaiing. Dus zijn er reactiekrachten loodrecht op de muur en parallel aan de muur en is er een reactiemoment.</>,
	<>De bevestiging is een scharnierbevestiging: deze voorkomt beweging loodrecht op de muur en parallel aan de muur, maar laat draaiing toe. Dus zijn er reactiekrachten loodrecht op de muur en parallel aan de muur, maar is er geen reactiemoment.</>,
	<>De bevestiging is een schuifverbinding: deze voorkomt beweging loodrecht op de muur, maar laat beweging parallel aan de muur toe. Er is dus een reactiekracht loodrecht op de muur, maar geen reactiekracht parallel aan de muur. Omdat deze verbinding draaiing voorkomt is er wel een reactiemoment.</>,
	<>De bevestiging is een scharnierende schuifverbinding: deze voorkomt beweging loodrecht op de muur, maar laat beweging parallel aan de muur toe. Er is dus een reactiekracht loodrecht op de muur, maar geen reactiekracht parallel aan de muur. Omdat deze verbinding draaiing toelaat is er geen reactiemoment.</>,
]
const endSupportObjects = [FixedSupport, HingeSupport, RollerSupport, RollerHingeSupport]
const midSupportObjects = [AdjacentFixedSupport, HalfHingeSupport, AdjacentRollerSupport, RollerHalfHingeSupport]

// Definition.
const definition = mechanicsExercises.supportReactions.drawFreeBodyDiagram.exercises.drawFreeBodyDiagram1
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem() {
	const { supportTypes, loadProperties } = useExerciseSolution<Content['Solution']['solution']>()!
	return <>
		<Par>Een balk is op twee punten bevestigd: links met een {supportNames[supportTypes[0]!]!} en rechts met een {supportNames[supportTypes[1]!]!}. Deze balk wordt van buitenaf belast met een {loadProperties.isForce ? 'kracht' : 'moment'}.</Par>
		<Diagram isInputField={false} />
		<Par>Teken het vrijlichaamsschema/schematisch diagram.</Par>
		<StepInputArea>
			<Diagram id="loads" isInputField={true} showSupports={false} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Schematiseer de bevestiging links: teken de bijbehorende reactiekrachten/momenten.</Par>
			<StepInputArea>
				<Diagram id="loadsLeft" isInputField={true} showSupports={false} zoom="A" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { supportTypes } }: Content['Solution']) {
		return <>
			<Par>{supportExplanation[supportTypes[0]!]!} Hiermee vinden we de onderstaande schematisering.</Par>
			<Diagram showSolution={true} showSupports={false} zoom="A" />
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Schematiseer de bevestiging rechts: teken de bijbehorende reactiekrachten/momenten.</Par>
			<StepInputArea>
				<Diagram id="loadsRight" isInputField={true} showSupports={false} zoom="B" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { B, supportTypes } }: Content['Solution']) {
		return <>
			<Par>{supportExplanation[supportTypes[1]!]!} Hiermee vinden we de onderstaande schematisering.</Par>
			<Diagram showSolution={true} showSupports={false} zoom="B" />
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Teken de schematisering links, de schematisering rechts en de externe belasting allemaal in één figuur.</Par>
			<StepInputArea>
				<Diagram id="loads" isInputField={true} showSupports={false} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <>
			<Par>We tekenen de schematisering van de twee bevestigingen (richting maakt niet uit) en de externe belasting (richting maakt wel uit) in één figuur. Zo krijgen we het onderstaande.</Par>
			<Diagram showSolution={true} showSupports={false} />
			<Par>Merk op dat je in een vrijlichaamsschema/schematisch diagram de bevestigingen normaliter <em>niet</em> tekent, maar afstanden die relevant zijn <em>wel</em>.</Par>
		</>
	},
}

function Diagram({ isInputField = false, id = 'loads', showSupports = true, showSolution = false, zoom: zoomName }: { isInputField?: boolean, id?: string, showSupports?: boolean, showSolution?: boolean, zoom?: 'A' | 'B' }) {
	const solution = useExerciseSolution<Content['Solution']['solution']>()!
	const { points, loads, externalLoad } = solution
	const zoom = zoomName ? solution[zoomName] : undefined

	// Define the transformation.
	const view: DrawingView = { type: 'scale', points: zoom ? [zoom] : points, scale: 70, margin: [80, [100, 80]], yDirection: 'up' }

	// Get all the required components.
	let loadsToDisplay = isInputField ? [] : showSolution
		? loads.map((load, index) => ({ load, color: index === loads.length - 1 ? loadColors.external : loadColors.reaction }))
		: [{ load: externalLoad, color: loadColors.external }]
	if (zoom)
		loadsToDisplay = loadsToDisplay.filter(({ load }) => isLoadAtPoint(load, zoom))
	const schematics = <Schematics loads={loadsToDisplay} showSupports={showSupports} zoom={zoom} />

	// Set up either a diagram or an input field with said diagram.
	const snappers = points
	return isInputField ?
		<FreeBodyDiagramInput fieldId={id} view={view} snappers={snappers} allowedPoints={Array.isArray(points) ? points : Object.values(points)}>{schematics}</FreeBodyDiagramInput> :
		<DrawingFigure view={view}>{schematics}</DrawingFigure>
}

function Schematics({ loads, showSupports = true, zoom }: { loads: { load: Load, color: string }[], showSupports?: boolean, zoom: Vector | undefined }) {
	const { supportTypes, A, B, points, isAEnd, isBEnd } = useExerciseSolution<Content['Solution']['solution']>()!
	const background = `var(--drawing-input-background, ${useTheme().palette.background.default})`
	const distanceLabelStyle = { background, padding: '0.3rem' }

	const SupportLeft = (isAEnd ? endSupportObjects : midSupportObjects)[supportTypes[0]!]!
	const SupportRight = (isBEnd ? endSupportObjects : midSupportObjects)[supportTypes[1]!]!

	return <>
		<Group clip><Beam positions={points} /></Group>

		{!zoom || zoom.equals(A) ? <SupportLeft position={A} angle={isAEnd ? Math.PI : Math.PI / 2} style={{ opacity: showSupports ? 1 : 0.1 }} /> : null}
		{!zoom || zoom.equals(B) ? <SupportRight position={B} angle={isBEnd ? 0 : Math.PI / 2} style={{ opacity: showSupports ? 1 : 0.1 }} /> : null}

		{points.map((point, index) => {
			if (zoom)
				return null
			const prev = points[index - 1]!
			if (index === 0 || prev.equals(point))
				return null
			return <Fragment key={index}>
				<Element position={{ position: point.interpolate(prev), pixelOffset: new Vector(0, -distanceShift) }} anchor={[0, 0]} style={distanceLabelStyle}><M>{new Quantity(`${point.x - prev.x}m`)}</M></Element>
				<Distance lineSegment={{ start: prev, end: point }} pixelOffset={new Vector(0, -distanceShift)} />
			</Fragment>
		})}

		{loads.map(({ load, color }, index) => <DiagramLoad key={index} load={load} color={color} />)}
	</>
}

// Feedback.
function checkMissingLoad({ fieldReport, solution }: Content['feedbackCheck']) {
	if (fieldReport.note?.code !== 'missingLoads') return
	const missingIndices = fieldReport.note.data?.missingIndices
	if (!Array.isArray(missingIndices) || typeof missingIndices[0] !== 'number') return
	const index = missingIndices[0]
	if (index === solution.loads.length - 1) return 'Vergeet de externe belasting niet mee te nemen.'
	const support = index < solution.loadsLeft.length ? 'linker' : 'rechter'
	return missingIndices.length === 1 ? `Er is nog een ontbrekende pijl. Kijk eens goed naar de ${support} bevestiging.` : `Er zijn nog ontbrekende pijlen. Kijk eerst eens goed naar de ${support} bevestiging.`
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: { fields: { loads: [checkMissingLoad] } },
})
