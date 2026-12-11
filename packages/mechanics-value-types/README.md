# @step-wise/mechanics-value-types

Connect the free-body diagram values from `@step-wise/engineering-mechanics` to input interpretation and equality.


## Free-body diagrams

`FreeBodyDiagram` is a list of engineering-mechanics loads. `FreeBodyDiagramInputValue` stores those loads in the existing `{ type: 'FreeBodyDiagram', value: SerializedLoad[] }` format.

- `freeBodyDiagramInputValueAdapter` converts between domain diagrams and stored input values using the engineering-mechanics load serializers.
- `freeBodyDiagramEqualityAdapter` compares diagrams using the engineering-mechanics free-body diagram defaults. Callers can override the comparison options for individual exercises.
- `freeBodyDiagramValueType` combines the adapters for one diagram type. `freeBodyDiagramValueTypes` exposes the keyed registry for exercise builders.

Use the equality adapter for grading and compare stored input values when deciding whether existing feedback still applies to an edited drawing.


## Workspace checks

From the repository root, run `npm run build --workspace=@step-wise/mechanics-value-types` and `npm run test:packages -- packages/mechanics-value-types`.
