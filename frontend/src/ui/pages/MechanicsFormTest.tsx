import { useState } from 'react'
import { Button, Stack, Typography } from '@mui/material'

import { type DrawingView, Circle, Label } from '@step-wise/drawing'
import { Beam, HingeSupport, RollerHingeSupport } from '@step-wise/engineering-diagrams'
import { type Load, compareLoadLists, createForce, createMoment, deriveLoadNames } from '@step-wise/engineering-mechanics'
import { Form, useFieldInputValue, useFormSnapshot } from '@step-wise/form'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import { M } from '@step-wise/math-display'
import { FreeBodyDiagramInput } from '@step-wise/mechanics-inputs'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

type InputValues = { loads: FreeBodyDiagramInputValue }
type DomainValues = { loads: Load[] }

const view: DrawingView = { type: 'identity', width: 480, height: 300 }
const points: [[number, number], [number, number]] = [[115, 150], [365, 150]]
const namedPoints = [{ name: 'A', position: points[0] }, { name: 'B', position: points[1] }]
const solution = [
	createForce({ position: points[0], angle: -Math.PI / 2, applicationPointAt: 'start' }),
	createMoment({ position: points[1], clockwise: true }),
]

export function MechanicsFormTest() {
	const [snapshot, setSnapshot] = useState<GradingFeedbackSnapshot>()
	return <Form<InputValues, DomainValues> interpretInputValue={freeBodyDiagramInputValueAdapter.interpret} onSubmit={({ inputValues, domainValues }) => {
		const { loads } = domainValues
		const comparison = compareLoadLists(loads, solution, { force: { applicationPointAt: 'ignore' }, moment: { openingDirection: 'ignore' } })
		const feedback = loads.length > solution.length
			? { correct: false, message: 'Draw exactly one force and one moment.' }
			: {
				correct: comparison.equal,
				message: comparison.equal ? 'Both loads match.' : 'Check the type, direction, and attachment point of each load.',
				subfields: Object.fromEntries(comparison.inputMatching.map((match, index) => [index, { correct: match !== undefined }])),
			}
		setSnapshot({ inputValues, feedback: { loads: feedback } })
	}}>
		<FeedbackProvider snapshot={snapshot}>
			<MechanicsFormFields />
		</FeedbackProvider>
	</Form>
}

function MechanicsFormFields() {
	const { isSubmitting } = useFormSnapshot()
	const value = useFieldInputValue<FreeBodyDiagramInputValue>('loads')
	return <Stack spacing={1} useFlexGap sx={{ alignItems: 'flex-start' }}>
		<Typography>Draw an upward force at A and a clockwise moment at B. Drag up from A for the force. From B, make a short drag to the right and slightly down for the moment.</Typography>
		<FreeBodyDiagramInput
			aria-label="Draw a force and a moment"
			fieldId="loads"
			view={view}
			allowedPoints={points}
			readOnly={isSubmitting}
			getLoadNames={loads => deriveLoadNames(loads, namedPoints)}
		>
			<MechanicsTestSchematic points={points} />
		</FreeBodyDiagramInput>
		<Typography component="output" variant="body2" sx={{ overflowWrap: 'anywhere' }}><code>InputValue = {JSON.stringify(value)}</code></Typography>
		<Button type="submit" variant="contained" disabled={isSubmitting}>Check loads</Button>
	</Stack>
}

export function MechanicsTestSchematic({ points }: { points: [[number, number], [number, number]] }) {
	return <>
		<HingeSupport position={points[0]} opacity={0.25} />
		<RollerHingeSupport position={points[1]} opacity={0.25} />
		<Beam positions={points} />
		{points.map((position, index) => <Circle key={index} center={position} radius={{ pixelDistance: 4 }} fill="currentColor" />)}
		<Label behind position={points[0]} angle={-3 * Math.PI / 4} distance={{ pixelDistance: 14 }}><M>A</M></Label>
		<Label behind position={points[1]} angle={-Math.PI / 4} distance={{ pixelDistance: 14 }}><M>B</M></Label>
	</>
}
