import { type PointerEvent, useMemo, useState } from 'react'
import { styled, useTheme } from '@mui/material'

import { SvgGroup, useDrawing } from '@step-wise/drawing'
import type { DrawingInputEditor } from '@step-wise/drawing-inputs'
import { defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
import type { Load } from '@step-wise/engineering-mechanics'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { toggleLoadSelection } from '../editing/index.ts'
import { getFeedbackIndices } from '../loadOrder.ts'

import { DiagramLoad } from './DiagramLoad.tsx'

const LoadTarget = styled(SvgGroup)({
	'&[data-hovered]': { filter: 'drop-shadow(0 0 2px currentColor)' },
	'&[data-selected]': { filter: 'drop-shadow(0 0 3px currentColor) drop-shadow(0 0 2px currentColor)' },
	'&[data-selected][data-hovered]': { filter: 'drop-shadow(0 0 4px currentColor) drop-shadow(0 0 2px currentColor)' },
})

// Render the loads in a free body diagram input, with feedback colors and selection highlights.
export function DiagramLoads({ editor }: { editor: DrawingInputEditor<Load[], FreeBodyDiagramInputValue> }) {
	// Load in all required data from hooks and props.
	const { palette } = useTheme()
	const { coordinateSystem, element } = useDrawing()
	const { feedback, inputState, inputValue, previewSelection, readOnly } = editor

	// Track the index of the load that is currently hovered by the pointer.
	const [hoveredIndex, setHoveredIndex] = useState<number>()

	// Determine which loads are affected by feedback and grading, and get the corresponding indices.
	const details = feedback?.type === 'validation' && !feedback.stale ? feedback.details : undefined
	const affectedLoads = details && typeof details === 'object' && 'loadIndices' in details && Array.isArray(details.loadIndices) ? details.loadIndices : []
	const grades = feedback?.type === 'grading' ? feedback.result.subfields : undefined
	const feedbackInput = feedback?.inputValue
	const feedbackIndices = useMemo(() => getFeedbackIndices(inputState, freeBodyDiagramInputValueAdapter.isInputValue(feedbackInput) ? feedbackInput : inputValue,), [inputState, inputValue, feedbackInput])

	// Render each load with the appropriate color, selection, and hover effects.
	return inputState.map((load, index) => {
		// Determine the color of the load based on feedback and grading information.
		const feedbackIndex = feedbackIndices[index]
		const correct = grades?.[feedbackIndex]?.correct
		const color = affectedLoads.includes(feedbackIndex) ? palette.warning.main : correct === undefined ? defaultEngineeringDiagramColors.input : correct ? palette.success.main : palette.error.main

		// Determine whether the load can be selected and whether it is currently hovered.
		const canSelect = !readOnly && !editor.gesture
		const hovered = canSelect && hoveredIndex === index

		// Determine whether the load should be selected when the user clicks on it. If the pointer is too close to the load's application point, it will be considered a new drag gesture instead of a selection click.
		const isSelectionTarget = (event: PointerEvent<SVGGElement>) => {
			if (!canSelect || event.isPrimary === false) return false
			const bounds = element?.getBoundingClientRect()
			if (!bounds?.width || !bounds.height) return true
			const anchor = coordinateSystem.drawingToClient(load.position, bounds)
			return anchor.distanceTo([event.clientX, event.clientY]) > 5
		}

		// Render the load with a target area for selection, and apply feedback colors and selection highlights.
		return <LoadTarget
			key={index}
			data-load-index={index}
			data-hovered={hovered || undefined}
			data-selected={!readOnly && previewSelection.has(index) || undefined}
			style={{ color, pointerEvents: canSelect ? 'visiblePainted' : 'none', cursor: hovered ? 'pointer' : undefined }}
			onPointerMove={event => {
				if (event.isPrimary === false) return
				const selectsLoad = isSelectionTarget(event)
				if (selectsLoad) event.preventDefault()
				setHoveredIndex(selectsLoad ? index : undefined)
			}}
			onPointerLeave={event => { if (event.isPrimary !== false) setHoveredIndex(undefined) }}
			onPointerDown={event => {
				if (event.button !== 0 || !isSelectionTarget(event)) return
				event.stopPropagation()
				event.preventDefault()
				editor.focus()
				editor.setSelection(toggleLoadSelection(index, editor.selection, event.shiftKey))
			}}
		>
			<DiagramLoad load={load} color={color} />
		</LoadTarget>
	})
}
