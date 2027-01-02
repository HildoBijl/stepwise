import { useTheme } from '@mui/material/styles'
import { useMemo } from 'react'

import { type DrawingView, type Position, DrawingFigure, SvgGroup as Group, CornerLabel, DistanceMarker as Distance, HtmlElement as Element, Label, Line as SvgLine } from '@step-wise/drawing'
import { Beam, Hinge, HingeSupport, RollerHingeSupport, LoadLabel, renderEngineeringDiagram as render, defaultEngineeringDiagramColors as loadColors } from '@step-wise/engineering-diagrams'
import type { Load } from '@step-wise/engineering-mechanics'
import { Vector, Line } from '@step-wise/geometry'
import { Translation, Condition } from '@step-wise/i18n'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { loadNameToVariable, exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { useFieldDomainValue } from '@step-wise/form'
import { InputGroup } from '@step-wise/input-components'

import { Par } from 'ui/components'
import { sumOfForces, sumOfMoments } from 'ui/eduContent/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

import { getLoadInputId, getNamedLoads, getUnknownNamedLoads } from './support'

const distanceShift = 60
const angleGraphicalSize = 60

// Definition.
const definition = mechanicsExercises.supportReactions.calculateBasicSupportReactions.exercises.calculateBasicSupportReactionsDiagonalSupport
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { P } = solution
	const inputLoads = useFieldDomainValue<Load[]>('loads')
	const loadNames = getUnknownNamedLoads(inputLoads, solution)
	return <>
		<Translation>
			<Par>A beam is connected through a hinge on the left and a hinging slider on the right. It is subjected to a load of <M>P = {P}</M>.</Par>
			<Diagram isInputField={false} />
			<Par>Draw the free body diagram.</Par>
			<StepInputArea>
				<Diagram isInputField={true} showSupports={false} />
			</StepInputArea>
			<Par>Calculate the unknown support reactions.</Par>
		</Translation >
		<StepInputArea>
			<InputGroup>
				{loadNames.map(({ name }) => <QuantityInput key={getLoadInputId(name)} fieldId={getLoadInputId(name)} prefix={<M>{loadNameToVariable(name)}=</M>} />)}
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Translation>
				<Par>Draw the free body diagram.</Par>
			</Translation>
			<StepInputArea>
				<Diagram isInputField={true} showSupports={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { hasAdjustedSolution } }: Content['Solution']) {
		return <Translation>
			<Par>A hinge (left) prevents horizontal and vertical motion, but does allow rotation. This means that there is a horizontal and vertical reaction force, but not a reaction torque. Similarly a hinging slider (right) only prevents motion perpendicular to the surface. This results, due to the slanted surface, in a rotated reaction force. This gives us the following diagram.</Par>
			<Diagram showSolution={true} showSupports={false} />
			<Par><Condition value={hasAdjustedSolution}><Condition.True>Note that this is according to the diagram you drew. The support reactions may also be drawn in the opposite direction.</Condition.True><Condition.False>The directions of the support reactions have been chosen such that the values are positive. They may also be drawn in the opposite direction, but then the calculated support reactions would be negative.</Condition.False></Condition></Par>
		</Translation>
	},
}

// Step 2.
const step2 = {
	Problem({ solution }: Content['Problem']) {
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const vFC = loadVariables[3]!
		return <>
			<Translation>
				<Par>Calculate the diagonal reaction force <M>{vFC}</M>.</Par>
			</Translation>
			<StepInputArea>
				<QuantityInput fieldId="FC" prefix={<M>{vFC}=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { directionIndices, l1, l2, angle, P, FCy, FC } }: Content['Solution']) {
		return <Translation>
			<Par>
				To find <M>F_C</M> we examine the sum of the moments around point <M>A</M>. In this case <M>F_(Ax)</M> and <M>F_(Ay)</M> have no effect. If we decompose <M>F_C</M> into components <M>F_(Cx)</M> and <M>F_(Cy)</M> too, then this gives the equilibrium equation
				<BM>{sumOfMoments('A', false)} P l_1 {directionIndices[3] ? '-' : '+'} F_(Cy) \left(l_1 + l_2\right) = 0.</BM>
				The solution for <M>F_(Cy)</M> follows as
				<BM>F_(Cy) = {directionIndices[3] ? '' : '-'} \frac(P l_1)(l_1 + l_2) = {directionIndices[3] ? '' : '-'} \frac({P.value} \cdot {l1.value})({l1.value} + {l2.value}) = {FCy}.</BM>
				Through decomposing forces <M>F_C</M> follows as
				<BM>F_C = \frac(F_(Cy))(\sin\left({angle}\right)) = \frac({FCy.value})(\sin\left({angle}\right)) = {FC}.</BM>
			</Par>
		</Translation>
	},
}

// Step 3.
const step3 = {
	Problem({ solution }: Content['Problem']) {
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const vFAy = loadVariables[2]!
		return <>
			<Translation>
				<Par>Calculate the vertical reaction force <M>{vFAy}</M>.</Par>
			</Translation>
			<StepInputArea>
				<QuantityInput fieldId="FAy" prefix={<M>{vFAy}=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { directionIndices, P, FCy, FAy } }: Content['Solution']) {
		return <Translation>
			<Par>
				To find <M>F_(Ay)</M> we look at the sum of the forces in the vertical direction. (This can also be done by examining moments around point <M>C</M>, but this is a bit more work.) This gives the equilibrium equation
				<BM>{sumOfForces(true)} {directionIndices[2] ? '' : '-'} F_(Ay) - P {directionIndices[3] ? '+' : '-'} F_(Cy) = 0.</BM>
				Solving this for <M>F_(Ay)</M> gives
				<BM>F_(Ay) = {directionIndices[2] ? '' : '-'} P {directionIndices[2] === directionIndices[3] ? '-' : '+'} F_(Cy) = {directionIndices[2] ? '' : '-'} {P.value} {directionIndices[2] === directionIndices[3] ? '-' : '+'} {FCy.value.texWithParentheses} = {FAy}.</BM>
			</Par>
		</Translation>
	},
}

// Step 4.
const step4 = {
	Problem({ solution }: Content['Problem']) {
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const vFAx = loadVariables[1]!
		return <>
			<Translation>
				<Par>Calculate the horizontal reaction force <M>{vFAx}</M>.</Par>
			</Translation>
			<StepInputArea>
				<QuantityInput fieldId="FAx" prefix={<M>{vFAx}=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { directionIndices, angle, FAx, FC, FCx } }: Content['Solution']) {
		return <Translation>
			<Par>
				To find <M>F_(Ax)</M> we look at the sum of the forces in the horizontal direction. In this case <M>F_(Ay)</M> and <M>F_(Cy)</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfForces(false)} {directionIndices[1] ? '' : '-'} F_(Ax) {directionIndices[3] ? '-' : '+'} F_(Cx) = 0.</BM>
				By decomposing forces we can find that
				<BM>F_(Cx) = F_C \sin\left({angle}\right) = {FC.value} \cdot \sin\left({angle}\right) = {FCx}.</BM>
				Solving the equilibrium equation for <M>F_(Ax)</M> then gives
				<BM>F_(Ax) = {directionIndices[1] === directionIndices[3] ? '' : '-'} F_(Cx) = {FAx}.</BM>
				And with this all support reactions have been determined.
			</Par>
		</Translation>
	},
}

function Diagram({ isInputField = false, showSupports = true, showSolution = false }) {
	const solution = useExerciseSolution<Content['Solution']['solution']>()!
	const { points, loads, angleRad } = solution
	const allowedPoints = useMemo(() => Object.values(points), [points])

	// Define the transformation.
	const view: DrawingView = { type: 'scale', points, scale: 70, margin: [[100, 120], 100], yDirection: 'up' }

	// Get all the required components.
	const loadsToDisplay = isInputField ? [] : (showSolution ? loads : [loads[0]!])
	const styledLoads = loadsToDisplay.map((load, index) => ({ ...load, color: showSolution && index > 0 ? loadColors.reaction : loadColors.external }))
	const schematics = <Schematics {...solution} loads={styledLoads} showSupports={showSupports} />

	// Set up either a diagram or an input field with said diagram.
	const snappers = [...Object.values(points), Line.fromPointAndAngle(points.C, -Math.PI / 2 + angleRad)]
	return isInputField ?
		<FreeBodyDiagramInput fieldId="loads" view={view} snappers={snappers} allowedPoints={allowedPoints} getLoadNames={loads => getNamedLoads(loads, solution)}>{schematics}</FreeBodyDiagramInput> :
		<DrawingFigure view={view}>{schematics}</DrawingFigure>
}

function Schematics({ l1, l2, angle, angleRad, points, loads, externalLoad, loadNameDefinitions, showSupports = true }: Content['Solution']['solution'] & { showSupports?: boolean }) {
	const { A, B, C } = points
	const background = `var(--drawing-input-background, ${useTheme().palette.background.default})`
	const distanceLabelStyle = { background, padding: '0.3rem' }
	const loadNames = getNamedLoads(loads, { points, externalLoad, loadNameDefinitions })
	const angleOrigin = Vector.fromPolar(50, angleRad - Math.PI / 2)
	const anglePositions: [Position, Position, Position] = [
		{ position: C, pixelOffset: angleOrigin.add(Vector.fromPolar(angleGraphicalSize, angleRad)) },
		{ position: C, pixelOffset: angleOrigin },
		{ position: C, pixelOffset: angleOrigin.add(new Vector(angleGraphicalSize, 0)) },
	]

	return <>
		<Group style={{ opacity: showSupports ? 1 : 0.1 }}>
			<HingeSupport position={A} hingeProps={{ visibility: 'hidden' }} />
			<RollerHingeSupport position={C} angle={Math.PI / 2 - angleRad} hingeProps={{ visibility: 'hidden' }} />
		</Group>

		<Beam positions={[A, C]} />
		<Group style={{ opacity: showSupports ? 1 : 0.1 }}>
			<Hinge position={A} />
			<Hinge position={C} />
		</Group>
		<Label position={A} angle={Math.PI * 3 / 4} distance={{ pixelDistance: 10 }}><M>A</M></Label>
		<Label position={B} angle={-Math.PI / 2} distance={{ pixelDistance: 10 }}><M>B</M></Label>
		<Label position={C} angle={Math.PI / 4} distance={{ pixelDistance: 10 }}><M>C</M></Label>

		<Group>{render(loads)}</Group>
		{loadNames.map((loadName, index) => <LoadLabel key={index} load={loadName.load}><M>{loadNameToVariable(loadName.name)}</M></LoadLabel>)}

		{showSupports ? <>
			<CornerLabel positions={anglePositions} size={{ pixelDistance: 28 }}><M>{angle}^\circ</M></CornerLabel>
			<Group>
				<SvgLine positions={anglePositions} />
			</Group>
		</> : null}

		<Distance lineSegment={{ start: A, end: B }} pixelOffset={new Vector(0, -distanceShift)} />
		<Element position={{ position: A.interpolate(B), pixelOffset: new Vector(0, -distanceShift) }} anchor={[0, 0]} style={distanceLabelStyle}><M>l_1 = {l1}</M></Element>

		<Distance lineSegment={{ start: B, end: C }} pixelOffset={new Vector(0, -distanceShift)} />
		<Element position={{ position: B.interpolate(C), pixelOffset: new Vector(0, -distanceShift) }} anchor={[0, 0]} style={distanceLabelStyle}><M>l_2 = {l2}</M></Element>
	</>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
