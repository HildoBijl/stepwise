import { useMemo } from 'react'
import { styled, useTheme } from '@mui/material'

import { SvgGroup } from '@step-wise/drawing'
import type { DrawingInputEditor } from '@step-wise/drawing-inputs'
import { defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
import type { Load } from '@step-wise/engineering-mechanics'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { toggleLoadSelection } from '../editing/index.ts'
import { getFeedbackIndices } from '../loadOrder.ts'

import { DiagramLoad } from './DiagramLoad.tsx'

const LoadTarget = styled(SvgGroup)({
	'&[data-editable]:hover': { filter: 'drop-shadow(0 0 2px currentColor)' },
	'&[data-selected]': { filter: 'drop-shadow(0 0 3px currentColor) drop-shadow(0 0 2px currentColor)' },
	'&[data-selected][data-editable]:hover': { filter: 'drop-shadow(0 0 4px currentColor) drop-shadow(0 0 2px currentColor)' },
})

export function DiagramLoads({ editor }: { editor: DrawingInputEditor<Load[], FreeBodyDiagramInputValue> }) {
	const { palette } = useTheme()
	const { feedback, inputState, inputValue, previewSelection, readOnly } = editor
	const details = feedback?.type === 'validation' && !feedback.stale ? feedback.details : undefined
	const affectedLoads = details && typeof details === 'object' && 'loadIndices' in details && Array.isArray(details.loadIndices) ? details.loadIndices : []
	const grades = feedback?.type === 'grading' ? feedback.result.subfields : undefined
	const feedbackInput = feedback?.inputValue
	const feedbackIndices = useMemo(() => getFeedbackIndices(inputState,
		freeBodyDiagramInputValueAdapter.isInputValue(feedbackInput) ? feedbackInput : inputValue,
	), [inputState, inputValue, feedbackInput])
	return inputState.map((load, index) => {
		const feedbackIndex = feedbackIndices[index]
		const correct = grades?.[feedbackIndex]?.correct
		const color = affectedLoads.includes(feedbackIndex) ? palette.warning.main :
			correct === undefined ? defaultEngineeringDiagramColors.input : correct ? palette.success.main : palette.error.main
		const canSelect = !readOnly && !editor.gesture
		return <LoadTarget
			key={index}
			data-load-index={index}
			data-editable={canSelect || undefined}
			data-selected={!readOnly && previewSelection.has(index) || undefined}
			style={{ color, pointerEvents: canSelect ? 'visiblePainted' : 'none', cursor: canSelect ? 'pointer' : undefined }}
			onPointerDown={event => {
				if (!canSelect || event.button !== 0 || event.isPrimary === false) return
				// Leave room to draw another load from the same application point.
				const anchor = editor.snapDrawingPosition(load.position)?.clientPosition
				if (anchor && anchor.distanceTo([event.clientX, event.clientY]) <= 5) return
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
