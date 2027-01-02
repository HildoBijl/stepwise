# @step-wise/drawing-inputs

Build form fields that learners can edit by drawing. The package provides a responsive drawing frame, pointer gestures, snapping, selection, deletion, and undo/redo. Each drawing tool defines the objects it edits and how those objects are stored.


## Workspace usage

Run `npm ci` at the repository root. The package is workspace-private and uses the application's React 19 and Material UI theme. The `/test` page includes a free-body diagram editor built with this package.


## Drawing fields

Mount `DrawingInput` in a `Form` or `FormProvider`. Pass a stable `FormFieldDefinition` with `normalizeInput` and `hydrateInput` to connect your committed drawing to its stored InputValue. The form's interpreter and field definition determine DomainValue and validation.

Set `displayOnly` on the field or its enclosing form or section to show the drawing and feedback without editing controls or a tab stop.

```tsx
<DrawingInput
	fieldId="circles"
	aria-label="Draw circles"
	definition={circleDefinition}
	view={{ type: 'identity', width: 400, height: 300 }}
	snappers={[[200, 150]]}
	onDraw={(circles, { start, current }) => {
		const radius = current.position.distanceTo(start.snappedPosition)
		if (radius < 2) return
		return {
			inputState: [...circles, { center: start.snappedPosition, radius }],
		}
	}}
>
	{({ inputState, gesture }) => <CircleEditor circles={inputState} gesture={gesture} />}
</DrawingInput>
```

The render function receives the typed input state and value, committed and preview selection, current feedback, and editor actions. Drawing overlays that only need pointer or gesture data can call `useDrawingInput()`. For example, `DragMarker` marks the start of a draw gesture. A custom `DrawingComponent` can replace `DrawingFigure` if it forwards the figure props and drawing handle.

The drawing frame exposes its surface color as the CSS custom property `--drawing-input-background`. Drawing labels can use this property as their background, with a fallback color for standalone diagrams.

Return an immutable update from `onDraw` or call `commit` for a tool-specific edit. Selection and previews stay in the editor. Each committed edit is one undo step. An external Form update clears the field's edit history.


## Snapping and selection

- Supply points, lines, or segments to `snappers`. Points add horizontal and vertical guides, and segments are extended to their supporting lines. Targets can depend on the input state. Nearby intersections take precedence over a single guide. `snapDistance` is measured in screen pixels and defaults to 20.
- `applySnapping` accepts a boolean or a predicate of the input state. Hover guides appear where a pointer down would start a draw. `snapOnDrag` controls the visibility of the guides while drawing. Pointer data includes raw and snapped positions in drawing, client, and internal drawing-pixel coordinates. Custom tools can call `snapClientPosition` or `snapDrawingPosition`.
- Provide `selection.getIds` and `selection.hitTest` to enable box selection. The modes are `noSnap` (default), `noDoubleSnap`, `always`, and `never`. Shift adds the rectangle's hits to the current selection. The hit test also drives the live selection preview.
- Provide `selection.deleteSelected` to enable deletion with Delete, Backspace, or the on-screen button. Set `selection.deleteLabel` to localize the button. Ctrl/Cmd+A selects all, Ctrl/Cmd+D or Escape clears the selection, and Ctrl/Cmd+Z and the usual redo shortcuts use the field's history.
- A pointer release completes a draw or selection. Pointer cancellation, lost capture, Escape during a gesture, and switching to read-only discard the preview. In read-only mode the field still displays the drawing and feedback. Custom interactive drawing children can suppress the default gesture by stopping pointer-down propagation.


## Clipboard

Supply `clipboard.copy` to serialize selected objects as plain text and `clipboard.paste` to parse text and return a `DrawingEdit`. A tool can decline either operation by returning `undefined`. Cut uses the copy handler and `selection.deleteSelected`. Each cut or paste is one undo step. The field handles clipboard events on the focused drawing surface and lets interactive children handle their own events.


## Verification

Run `npm run test:packages -- packages/drawing-inputs` and `npm run build --workspace=@step-wise/drawing-inputs` from the repository root.
