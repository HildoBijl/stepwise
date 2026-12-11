import { useState } from 'react'
import { Button, Stack, Typography, useTheme } from '@mui/material'

import { Circle } from '@step-wise/drawing'
import { type FormFieldDefinition, Form, useFieldInputValue, useFormSnapshot } from '@step-wise/form'
import { type FieldGradingFeedback, type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import { type DrawingInputEditor, type DrawingSelectionOptions, DrawingInput, DragMarker } from '@step-wise/drawing-inputs'

import { type CircleValue, circleClipboard, circleView, minimumCircleRadius } from './drawingFormTestCircles.ts'

type CircleInputValue = { type: 'Circles', value: CircleValue[] }
type CircleInputValues = { circles: CircleInputValue }
type CircleDomainValues = { circles: CircleValue[] }

const targetCenters: [number, number][] = [[110, 150], [290, 150]]
const targetRadius = 45

const definition: FormFieldDefinition<CircleValue[], CircleInputValue, CircleValue[]> = {
	defaultInputValue: { type: 'Circles', value: [] },
	normalizeInput: circles => ({ type: 'Circles', value: getCirclesInGradingOrder(circles).map(({ circle }) => circle) }),
	hydrateInput: ({ value }) => value,
	isInputValueEmpty: ({ value }) => value.length === 0,
	liveValidation: true,
	validateDomainValue: ({ domainValue }) => domainValue.length < 2
		? { valid: false, feedback: 'Draw at least two circles before submitting.' }
		: { valid: true },
}

// Keep the draw index so grading feedback can be mapped back to the editor's order.
function getCirclesInGradingOrder(circles: readonly CircleValue[]) {
	return circles.map((circle, drawIndex) => ({ circle, drawIndex })).sort(({ circle: a }, { circle: b }) =>
		a.center[0] - b.center[0] || a.center[1] - b.center[1] || a.radius - b.radius,
	)
}

const selection: DrawingSelectionOptions<CircleValue[]> = {
	getIds: circles => circles.keys(),
	hitTest: (circles, { rectangle }) => circles.flatMap(({ center, radius }, index) => rectangle.intersectsCircle(center, radius) ? [index] : []),
	deleteSelected: (circles, ids) => circles.filter((_, index) => !ids.has(index)),
}

export function DrawingFormTest() {
	const [snapshot, setSnapshot] = useState<GradingFeedbackSnapshot>()
	return <Form<CircleInputValues, CircleDomainValues> interpretInputValue={input => input.value} onSubmit={async submission => {
		await new Promise(resolve => setTimeout(resolve, 400))
		setSnapshot({
			inputValues: submission.inputValues,
			feedback: { circles: getCircleFeedback(submission.domainValues.circles) },
		})
	}}>
		<FeedbackProvider snapshot={snapshot}>
			<DrawingFormTestFields />
		</FeedbackProvider>
	</Form>
}

function getCircleFeedback(circles: readonly CircleValue[]): FieldGradingFeedback {
	if (circles.length > targetCenters.length) return { correct: false, message: 'Draw exactly two circles.' }

	// Each guide can give credit to only one circle.
	const matchedTargets = new Set<number>()
	const subfields = Object.fromEntries(circles.map(({ center, radius }, index) => {
		const target = targetCenters.findIndex(([x, y]) => center[0] === x && center[1] === y)
		const correct = target !== -1 && !matchedTargets.has(target) && Math.abs(radius - targetRadius) <= 8
		if (correct) matchedTargets.add(target)
		return [index, { correct }]
	}))
	const correct = matchedTargets.size === targetCenters.length
	const message = correct ? 'Both circles match.' :
		matchedTargets.size === 1 ? 'One circle matches. Check the other one.' : 'Draw exactly one circle over each dashed guide.'
	return { correct, message, subfields }
}

function DrawingFormTestFields() {
	const { isSubmitting } = useFormSnapshot()
	const value = useFieldInputValue<CircleInputValue>('circles')
	return <Stack spacing={1} useFlexGap sx={{ alignItems: 'flex-start' }}>
		<Typography>Drag from each marked center to trace its dashed circle. Drag from an empty area to select circles, then use the delete button to remove them.</Typography>
		<DrawingInput
			aria-label="Draw two circles"
			fieldId="circles"
			definition={definition}
			view={circleView}
			readOnly={isSubmitting}
			snappers={targetCenters}
			snapOnDrag={false}
			selection={{ ...selection, mode: 'noDoubleSnap' }}
			clipboard={circleClipboard}
			onDraw={(circles, { start, current }) => {
				const radius = current.position.distanceTo(start.snappedPosition)
				if (radius < minimumCircleRadius) return
				const center: [number, number] = [Math.round(start.snappedPosition.x), Math.round(start.snappedPosition.y)]
				return { inputState: [...circles, { center, radius: Math.round(radius) }], selection: [circles.length] }
			}}
		>
			{editor => <DemoCircles editor={editor} />}
		</DrawingInput>
		<Typography component="output" variant="body2" sx={{ overflowWrap: 'anywhere' }}><code>InputValue = {JSON.stringify(value)}</code></Typography>
		<Button type="submit" variant="contained" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Check circles'}</Button>
	</Stack>
}

function DemoCircles({ editor }: { editor: DrawingInputEditor<CircleValue[], CircleInputValue> }) {
	const { palette } = useTheme()
	const { inputState, previewSelection, gesture, feedback } = editor
	const circleFeedback = feedback?.type === 'grading' ? feedback.result.subfields : undefined
	const feedbackByDrawIndex = circleFeedback && new Map(getCirclesInGradingOrder(inputState).map(({ drawIndex }, gradingIndex) => [drawIndex, circleFeedback[gradingIndex]]))
	return <>
		{targetCenters.map(center => <Circle key={center[0]} center={center} radius={targetRadius} fill="none" stroke={palette.text.secondary} strokeDasharray="4 4" />)}
		{targetCenters.map(center => <Circle key={center[0]} center={center} radius={{ pixelDistance: 3 }} fill={palette.primary.main} />)}
		{inputState.map(({ center, radius }, index) => {
			const correct = feedbackByDrawIndex?.get(index)?.correct
			const color = correct === undefined ? palette.info.main : correct ? palette.success.main : palette.error.main
			return <Circle key={index} center={center} radius={radius} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={previewSelection.has(index) ? 4 : 2} />
		})}
		{gesture?.kind === 'draw' && <>
			<Circle center={gesture.start.snappedPosition} radius={gesture.current.position.distanceTo(gesture.start.snappedPosition)} fill={palette.primary.main} fillOpacity={0.12} stroke={palette.primary.main} />
			<DragMarker />
		</>}
	</>
}
