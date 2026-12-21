# @step-wise/mechanics-inputs

React form fields for engineering mechanics. `FreeBodyDiagramInput` lets students draw and edit forces and moments over a schematic supplied by the exercise.


## FreeBodyDiagramInput

Use the field inside a Form that interprets `FreeBodyDiagram` input values. The shared input adapter is available from `@step-wise/mechanics-value-types`.

```tsx
<FreeBodyDiagramInput fieldId="loads" view={view} allowedPoints={[A, B]}>
	<Beam positions={[A, B]} />
</FreeBodyDiagramInput>
```

- `allowedPoints` restricts load attachment during validation. An explicit `snappers` prop can supply different or additional snap targets.
- Drag from a snap guide to create a load. A short drag creates a moment when enabled, and a longer drag creates a force. Ending at a snapped intersection creates a force with its arrowhead at that point. Set `allowMoments={false}` for force-only fields.
- Click a load or drag a selection rectangle to select loads. Shift extends the selection. Press R or F to reverse the selected loads. Delete, copy, cut, paste, and undo/redo use the drawing editor's controls and shortcuts.
- Supply `getLoadNames` to show KaTeX labels for the committed loads and current preview. For standard naming, use `getLoadNames={loads => deriveLoadNames(loads, namedPoints)}` with `deriveLoadNames` from `@step-wise/engineering-mechanics`. Load the KaTeX stylesheet once in the application.
- Validation checks for missing, duplicate, or disallowed loads and for loads disconnected from `allowedPoints`. Optional `liveValidation` and `validateDomainValue` use the Form conventions.
- Grading feedback can use `subfields` keyed by the load's index in the submitted value. Normalization sorts loads by type, position, and their remaining stored properties. The editor maps feedback back to draw order, so cutting and pasting back the same loads restores their highlights. Duplicates are retained.

The field uses Material UI theme colors for validation and grading. Reusable messages use the frontend's `packages/inputs/mechanics` catalog and fall back to English without a translation provider.

For report-based exercise feedback, pass `mechanicsFeedbackTypes` to the exercise component's `feedback.types` option. The FreeBodyDiagram feedback type translates notes from `gradeFreeBodyDiagram` in `@step-wise/mechanics-grading`. The exercise feedback system uses the report's subfield verdicts to highlight individual loads.


## Verification

Run `npm run build --workspace=@step-wise/mechanics-inputs` and `npm run test:packages -- packages/mechanics-inputs`. The Form Test section on the frontend's `/test` page demonstrates force and moment creation, validation, and grading.
