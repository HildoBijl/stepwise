import { useMemo } from 'react'

import { resolveDrawingView } from '@step-wise/drawing'
import { type DrawingSelectionOptions, DrawingInput } from '@step-wise/drawing-inputs'
import type { Load } from '@step-wise/engineering-mechanics'
import { useTextTranslation } from '@step-wise/i18n'

import { createLoadClipboard, getLoadFromGesture, getLoadIndicesInRectangle, reverseSelectedLoads } from './editing/index.ts'
import { DiagramLoads, LoadLabels, LoadPreview } from './rendering/index.ts'
import { createFreeBodyDiagramFieldDefinition } from './fieldDefinition.tsx'
import { freeBodyDiagramMessages } from './messages.ts'
import type { FreeBodyDiagramInputProps } from './types.ts'

export function FreeBodyDiagramInput({ 'aria-label': ariaLabel, children, view, snappers, required = true, allowedPoints, allowMoments = true, minimumDragDistance = 12, maximumMomentDistance = 60, liveValidation = false, validateDomainValue, getLoadNames, ...drawingProps }: FreeBodyDiagramInputProps) {
	// Set up labels for accessibility.
	const defaultAriaLabel = useTextTranslation({ ...freeBodyDiagramMessages, id: 'label', source: 'Free-body diagram' })
	const deleteLabel = useTextTranslation({ ...freeBodyDiagramMessages, id: 'deleteSelection', source: 'Delete selected loads' })

	// Set up the Form definition.
	const definition = useMemo(() => createFreeBodyDiagramFieldDefinition({ required, allowedPoints, allowMoments, liveValidation, validateDomainValue }), [required, allowedPoints, allowMoments, liveValidation, validateDomainValue])

	// Set up the drawing input props.
	const coordinates = useMemo(() => resolveDrawingView(view), [view])
	const clipboard = useMemo(() => createLoadClipboard(allowMoments), [allowMoments])
	const selection: DrawingSelectionOptions<Load[]> = {
		getIds: loads => loads.keys(),
		hitTest: (loads, { rectangle }) => getLoadIndicesInRectangle(loads, rectangle, coordinates),
		deleteSelected: (loads, ids) => loads.filter((_, index) => !ids.has(index)),
		deleteLabel,
	}
	const gestureOptions = { allowMoments, minimumDragDistance, maximumMomentDistance }

	// Render the drawing input with the specified props and children.
	return <DrawingInput
		{...drawingProps}
		aria-label={ariaLabel ?? defaultAriaLabel}
		definition={definition}
		view={view}
		snappers={snappers ?? allowedPoints}
		selection={selection}
		clipboard={clipboard}
		onDraw={(loads, gesture) => {
			const load = getLoadFromGesture(gesture, coordinates, gestureOptions)
			if (load) return { inputState: [...loads, load], selection: [loads.length] }
		}}
		onKeyDown={(event, editor) => {
			if (editor.gesture || !editor.selection.size || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
			if (event.key.toLowerCase() !== 'r' && event.key.toLowerCase() !== 'f') return
			event.preventDefault()
			editor.commit({ inputState: reverseSelectedLoads(editor.inputState, editor.selection) })
		}}>
		{editor => {
			const preview = editor.gesture?.kind === 'draw' ? getLoadFromGesture(editor.gesture, coordinates, gestureOptions) : undefined
			const names = getLoadNames?.(preview ? [...editor.inputState, preview] : editor.inputState)
			return <>
				{children}
				<DiagramLoads editor={editor} />
				<LoadPreview gesture={editor.gesture} load={preview} />
				{names && <LoadLabels names={names} />}
			</>
		}}
	</DrawingInput>
}
