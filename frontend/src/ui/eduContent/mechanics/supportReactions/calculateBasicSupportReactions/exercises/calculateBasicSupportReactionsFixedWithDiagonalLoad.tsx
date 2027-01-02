import { useTheme } from '@mui/material/styles'
import { useMemo } from 'react'

import { type Expression } from '@step-wise/cas'
import { type DrawingView, DrawingFigure, SvgGroup as Group, CornerLabel, DistanceMarker as Distance, HtmlElement as Element, Label } from '@step-wise/drawing'
import { Beam, FixedSupport, LoadLabel, renderEngineeringDiagram as render, defaultEngineeringDiagramColors as loadColors, defaultMomentRadiusInPixels, defaultForceLengthInPixels as defaultGraphicalForceLength } from '@step-wise/engineering-diagrams'
import { type Load, type Force, loadsEqual, isMoment } from '@step-wise/engineering-mechanics'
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

// Definition.
const definition = mechanicsExercises.supportReactions.calculateBasicSupportReactions.exercises.calculateBasicSupportReactionsFixedWithDiagonalLoad
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution }: Content['Problem']) {
	const { P, angle } = solution
	const inputLoads = useFieldDomainValue<Load[]>('loads')
	const loadNames = getUnknownNamedLoads(inputLoads, solution)
	return <>
		<Translation>
			<Par>A beam is clamped to a wall and subjected to a load of <M>P = {P}</M>. The load is at an angle of <M>{angle}^\circ</M> with respect to the horizontal.</Par>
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
			<Par>A clamp prevents all motion, and hence allows for a horizontal reaction force, a vertical reaction force and a reaction torque. Together with the external load, this gives us the following diagram.</Par>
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
		const { directionIndices, angle, P, Px, FAx } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [, vFAx, vFAy, vMA] = loadVariables as [Expression, Expression, Expression, Expression]
		return <Translation>
			<Par>
				To find <M>{vFAx}</M> we examine the sum of the forces in the horizontal direction. In this case <M>{vFAy}</M> and <M>{vMA}</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfForces(false)} P_x {directionIndices[1] ? '-' : '+'} {vFAx} = 0.</BM>
				The horizontal component <M>P_x</M> here equals
				<BM>P_x = P \cos\left({angle}\right) = {P.value} \cdot \cos\left({angle}\right) = {Px}.</BM>
				If we solve the equilibrium equation for <M>{vFAx}</M>, then we get
				<BM>{vFAx} = {directionIndices[1] ? '' : '-'} P_x = {FAx}.</BM>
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
	Solution({ solution }: Content['Solution']) {
		const { directionIndices, angle, P, Py, FAy } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [, vFAx, vFAy, vMA] = loadVariables as [Expression, Expression, Expression, Expression]
		return <Translation>
			<Par>
				To find <M>{vFAy}</M> we examine the sum of the forces in the vertical direction. In this case <M>{vFAx}</M> and <M>{vMA}</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfForces(true)} {directionIndices[2] ? '' : '-'} {vFAy} - P_y = 0.</BM>
				The vertical component <M>P_y</M> here equals
				<BM>P_y = P \sin\left({angle}\right) = {P.value} \cdot \sin\left({angle}\right) = {Py}.</BM>
				If we solve the equilibrium equation for <M>{vFAy}</M>, then we get
				<BM>{vFAy} = {directionIndices[2] ? '' : '-'} P_y = {FAy}.</BM>
			</Par>
		</Translation>
	},
}

// Step 4.
const step4 = {
	Problem({ solution }: Content['Problem']) {
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const vMA = loadVariables[3]!
		return <>
			<Translation>
				<Par>Calculate the reaction torque <M>{vMA}</M>.</Par>
			</Translation>
			<StepInputArea>
				<QuantityInput fieldId="MA" prefix={<M>{vMA}=</M>} />
			</StepInputArea>
		</>
	},
	Solution({ solution }: Content['Solution']) {
		const { directionIndices, l1, Py, MA } = solution
		const loadVariables = solution.loadNameDefinitions.map(loadNameToVariable)
		const [, vFAx, vFAy, vMA] = loadVariables as [Expression, Expression, Expression, Expression]
		return <Translation>
			<Par>
				To find <M>{vMA}</M> we examine the sum of the moments around point <M>A</M>. In this case <M>{vFAx}</M> and <M>{vFAy}</M> have no effect. This gives us the equilibrium equation
				<BM>{sumOfMoments('A', false)} P_y l_1 {directionIndices[3] ? '-' : '+'} {vMA} = 0.</BM>
				The solution follows as
				<BM>{vMA} = {directionIndices[3] ? '' : '-'} P_y l_1 = {directionIndices[3] ? '' : '-'} {Py.value} \cdot {l1.value} = {MA}.</BM>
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
	const view: DrawingView = { type: 'scale', points, scale: 70, margin: [[120, 80], [90, 110]], yDirection: 'up' }

	// Get all the required components.
	const loadsToDisplay = isInputField ? [] : (showSolution ? loads : [loads[0]!])
	const styledLoads = loadsToDisplay.map((load, index) => ({ ...load, color: showSolution && index > 0 ? loadColors.reaction : loadColors.external }))
	const schematics = <Schematics {...solution} loads={styledLoads} showSupports={showSupports} />

	// Set up either a diagram or an input field with said diagram.
	const snappers = [...Object.values(points), Line.fromPointAndAngle(points.B, -angleRad)]
	return isInputField ?
		<FreeBodyDiagramInput fieldId="loads" view={view} snappers={snappers} allowedPoints={allowedPoints} getLoadNames={loads => getNamedLoads(loads, solution)}>{schematics}</FreeBodyDiagramInput> :
		<DrawingFigure view={view}>{schematics}</DrawingFigure>
}

function Schematics({ l1, l2, angle, points, loads, externalLoad, loadNameDefinitions, showSupports = true }: Content['Solution']['solution'] & { showSupports?: boolean }) {
	const background = `var(--drawing-input-background, ${useTheme().palette.background.default})`
	const distanceLabelStyle = { background, padding: '0.3rem' }
	const loadNames = getNamedLoads(loads, { points, externalLoad, loadNameDefinitions })
	const { A, B, C } = points
	const displayedExternalLoad = loads.find(load => loadsEqual(load, externalLoad)) as Force | undefined

	return <>
		<Group style={{ opacity: showSupports ? 1 : 0.1 }}>
			<FixedSupport position={points.A} angle={Math.PI} />
		</Group>

		<Beam positions={[A, C]} />
		<Label position={A} angle={-Math.PI / 4} distance={{ pixelDistance: loads.some(load => isMoment(load) && load.position.equals(A)) ? defaultMomentRadiusInPixels + 8 : 10 }}><M>A</M></Label>
		<Label position={B} angle={-Math.PI / 2} distance={{ pixelDistance: 10 }}><M>B</M></Label>
		<Label position={C} angle={0} distance={{ pixelDistance: 10 }}><M>C</M></Label>

		<Group>{render(loads)}</Group>
		{loadNames.map((loadName, index) => <LoadLabel key={index} load={loadName.load}><M>{loadNameToVariable(loadName.name)}</M></LoadLabel>)}

		{displayedExternalLoad ? <CornerLabel positions={[B.subtract(Vector.fromPolar(defaultGraphicalForceLength / 70, -displayedExternalLoad.angle)), B, A]} size={{ pixelDistance: 32 }}><M>{angle}^\circ</M></CornerLabel> : null}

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
