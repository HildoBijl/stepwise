import { useTheme } from '@mui/material/styles'
import { useMemo } from 'react'

import { type Expression } from '@step-wise/cas'
import { type DrawingView, DrawingFigure, SvgGroup as Group, DistanceMarker as Distance, HtmlElement as Element, Label } from '@step-wise/drawing'
import { Beam, Hinge, HingeSupport, RollerHingeSupport, LoadLabel, renderEngineeringDiagram as render, defaultEngineeringDiagramColors as loadColors, defaultMomentRadiusInPixels } from '@step-wise/engineering-diagrams'
import { type Load, isMoment } from '@step-wise/engineering-mechanics'
import { Vector, Line } from '@step-wise/geometry'
import { Translation, Condition } from '@step-wise/i18n'
import { type StepExerciseComponentData, StepInputArea, useExerciseSolution } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { loadNameToVariable, exercises as mechanicsExercises } from '@step-wise/mechanics-exercises'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'
import { type Quantity } from '@step-wise/physics-core'
import { QuantityInput } from '@step-wise/physics-inputs'
import { useFieldDomainValue } from '@step-wise/form'
import { InputGroup } from '@step-wise/input-components'

import { Par } from 'ui/components'
import { sumOfForces, sumOfMoments } from 'ui/eduContent/mechanics'
import { createMechanicsStepExerciseComponent } from 'ui/eduTools/exercises/createMechanicsStepExerciseComponent'

import { getLoadInputId, getNamedLoads, getUnknownNamedLoads } from './support'

const distanceShift = 60

// Definition.
const definition = mechanicsExercises.supportReactions.calculateBasicSupportReactions.exercises.calculateBasicSupportReactionsDiagonalBeam
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { M: Moment } = solution
	const inputLoads = useFieldDomainValue<Load[]>('loads')
	const loadNames = getUnknownNamedLoads(inputLoads, solution)
	return <>
		<Translation>
			<Par>A beam is connected through a hinge on the left and a hinging slider on the right. It is subjected to a moment <M>M = {Moment}</M>.</Par>
			<Diagram isInputField={false} />
			<Par>Draw the free body diagram.</Par>
			<StepInputArea>
				<Diagram isInputField={true} showSupports={false} />
			</StepInputArea>
			<Par>Calculate the unknown support reactions.</Par>
		</Translation>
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
			<Par>A hinge (left) prevents horizontal and vertical motion, but does allow rotation. This means that there is a horizontal and vertical reaction force, but not a reaction torque. Similarly a hinging slider (right) only prevents motion perpendicular to the surface. This results in a vertical reaction force. This gives us the following diagram.</Par>
			<Diagram showSolution={true} showSupports={false} />
			<Par><Condition value={hasAdjustedSolution}><Condition.True>Note that this is according to the diagram you drew. The support reactions may also be drawn in the opposite direction.</Condition.True><Condition.False>The directions of the support reactions have been chosen such that the values are positive. They may also be drawn in the opposite direction, but then the calculated support reactions would be negative.</Condition.False></Condition></Par>
		</Translation>
	},
}

// Step 2.
const step2 = {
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
	Solution({ solution }: Content['Solution']) {
		const { loadValues, directionIndices } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [, vFAx, vFAy, vFC] = loadVariables as [Expression, Expression, Expression, Expression]
		const [, FAx, ,] = loadValues as [Quantity, Quantity, Quantity, Quantity]
		return <Translation>
			<Par>
				To find <M>{vFAx}</M> we look at the sum of the forces in the horizontal direction. In this case <M>{vFAy}</M> and <M>{vFC}</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfForces(false)} {directionIndices[1] ? '' : '-'} {vFAx} = 0.</BM>
				This directly tells us that <M>{vFAx} = {FAx}</M>.
			</Par>
		</Translation>
	},
}

// Step 3.
const step3 = {
	Problem({ solution }: Content['Problem']) {
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const vFC = loadVariables[3]!
		return <>
			<Translation>
				<Par>Calculate the vertical reaction force <M>{vFC}</M>.</Par>
			</Translation>
			<StepInputArea>
				<QuantityInput fieldId="FC" prefix={<M>{vFC}=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution }: Content['Solution']) {
		const { loadValues, directionIndices, l1, l2, clockwise } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [vMoment, vFAx, vFAy, vFC] = loadVariables as [Expression, Expression, Expression, Expression]
		const [Moment, , , FC] = loadValues as [Quantity, Quantity, Quantity, Quantity]
		return <Translation>
			<Par>
				To find <M>{vFC}</M> we look at the sum of the moments around point <M>A</M>. In this case <M>{vFAx}</M> and <M>{vFAy}</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfMoments('A', false)} {clockwise ? '' : '-'} {vMoment} {clockwise === directionIndices[3] ? '-' : '+'} {vFC} \left(l_1 + l_2\right) = 0.</BM>
				The solution follows as
				<BM>{vFC} = {directionIndices[3] ? '' : '-'} \frac({vMoment})(l_1 + l_2) = {directionIndices[3] ? '' : '-'} \frac({Moment.value})({l1.value} + {l2.value}) = {FC}.</BM>
			</Par>
		</Translation>
	},
}

// Step 4.
const step4 = {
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
	Solution({ solution }: Content['Solution']) {
		const { loadValues, clockwise, directionIndices } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [, , vFAy, vFC] = loadVariables as [Expression, Expression, Expression, Expression]
		const [, , FAy,] = loadValues as [Quantity, Quantity, Quantity, Quantity]
		return <Translation>
			<Par>
				To find <M>{vFAy}</M> we examine the sum of the forces in the vertical direction. (It's also possible through moments around point <M>C</M> or a point vertically below <M>C</M>, but this is a bit more work.) This gives the equilibrium equation
				<BM>{sumOfForces(true)} {clockwise === directionIndices[2] ? '-' : ''} {vFAy} {clockwise === directionIndices[3] ? '+' : '-'} {vFC} = 0.</BM>
				Solving this for <M>{vFAy}</M> gives
				<BM>{vFAy} = {directionIndices[2] === directionIndices[3] ? '' : '-'} {vFC} = {FAy}.</BM>
				And with this all support reactions have been determined.
			</Par>
		</Translation>
	},
}

function Diagram({ isInputField = false, showSupports = true, showSolution = false }) {
	const solution = useExerciseSolution<Content['Solution']['solution']>()!
	const { points, loads } = solution
	const allowedPoints = useMemo(() => Object.values(points), [points])

	// Define the transformation.
	const view: DrawingView = { type: 'scale', points, scale: 70, margin: [110, 100], yDirection: 'up' }

	// Get all the required components.
	const loadsToDisplay = isInputField ? [] : (showSolution ? loads : [loads[0]!])
	const styledLoads = loadsToDisplay.map((load, index) => ({ ...load, color: showSolution && index > 0 ? loadColors.reaction : loadColors.external }))
	const schematics = <Schematics {...solution} loads={styledLoads} showSupports={showSupports} />

	// Set up either a diagram or an input field with said diagram.
	const snappers = [...Object.values(points), Line.fromPoints(points.A, points.C)]
	return isInputField ?
		<FreeBodyDiagramInput fieldId="loads" view={view} snappers={snappers} allowedPoints={allowedPoints} getLoadNames={loads => getNamedLoads(loads, solution)}>{schematics}</FreeBodyDiagramInput> :
		<DrawingFigure view={view}>{schematics}</DrawingFigure>
}

function Schematics({ l1, l2, l3, clockwise, angle, points, Bx, Cx, loads, externalLoad, loadNameDefinitions, showSupports = true }: Content['Solution']['solution'] & { showSupports?: boolean }) {
	const { A, B, C } = points
	const horizontalDistancePoints = [A, Bx, Cx].map(point => new Vector(point.x, C.y))
	const background = `var(--drawing-input-background, ${useTheme().palette.background.default})`
	const distanceLabelStyle = { background, padding: '0.3rem' }
	const loadNames = getNamedLoads(loads, { points, externalLoad, loadNameDefinitions })

	return <>
		<Group style={{ opacity: showSupports ? 1 : 0.1 }}>
			<HingeSupport position={A} hingeProps={{ visibility: 'hidden' }} />
			<RollerHingeSupport position={C} hingeProps={{ visibility: 'hidden' }} />
		</Group>

		<Beam positions={[A, C]} />
		<Group style={{ opacity: showSupports ? 1 : 0.1 }}>
			<Hinge position={A} />
			<Hinge position={C} />
		</Group>
		<Label position={A} angle={Math.PI * 3 / 4} distance={{ pixelDistance: 10 }}><M>A</M></Label>
		<Label position={B} angle={-angle - (clockwise ? 1 : -1) * Math.PI / 2} distance={{ pixelDistance: loads.some(load => isMoment(load) && load.position.equals(B)) ? defaultMomentRadiusInPixels + 8 : 10 }}><M>B</M></Label>
		<Label position={C} angle={Math.PI / 4} distance={{ pixelDistance: 10 }}><M>C</M></Label>

		<Group>{render(loads)}</Group>
		{loadNames.map((loadName, index) => <LoadLabel key={index} load={loadName.load}><M>{loadNameToVariable(loadName.name)}</M></LoadLabel>)}

		<Distance lineSegment={{ start: horizontalDistancePoints[0]!, end: horizontalDistancePoints[1]! }} pixelOffset={new Vector(0, -distanceShift)} />
		<Element position={{ position: horizontalDistancePoints[0]!.interpolate(horizontalDistancePoints[1]!), pixelOffset: new Vector(0, -distanceShift) }} anchor={[0, 0]} style={distanceLabelStyle}><M>l_1 = {l1}</M></Element>

		<Distance lineSegment={{ start: horizontalDistancePoints[1]!, end: horizontalDistancePoints[2]! }} pixelOffset={new Vector(0, -distanceShift)} />
		<Element position={{ position: horizontalDistancePoints[1]!.interpolate(horizontalDistancePoints[2]!), pixelOffset: new Vector(0, -distanceShift) }} anchor={[0, 0]} style={distanceLabelStyle}><M>l_2 = {l2}</M></Element>

		<Distance lineSegment={{ start: Cx, end: C }} pixelOffset={new Vector(distanceShift, 0)} />
		<Element position={{ position: Cx.interpolate(C), pixelOffset: new Vector(distanceShift, 0) }} rotate={-Math.PI / 2} anchor={[0, 0]} style={distanceLabelStyle}><M>l_3 = {l3}</M></Element>
	</>
}

// Build.
export const exerciseComponent = createMechanicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
