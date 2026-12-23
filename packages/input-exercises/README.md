# @step-wise/input-exercises

Build educational exercises that interpret learner input, check it against generated parameters, update practiced skills, and track whether the exercise was solved or given up.

This package specializes the reducer model from [@step-wise/exercise-definition](https://www.npmjs.com/package/@step-wise/exercise-definition). Exercise authors describe how to generate a problem and check an answer; the builders in this package supply the solo- and group-reducers.


## Installation

```bash
npm install @step-wise/input-exercises
```


## Mono exercises

A `MonoExercise` checks one problem as a whole. The input is either correct or it's not. Create one with `buildMonoExercise`:

```ts
import { buildMonoExercise, getInput } from '@step-wise/input-exercises'

type Parameters = { left: number, right: number }
type Solution = { answer: number }

const addition = buildMonoExercise<Parameters, Solution>({
	metadata: { skill: 'addition' },
	generateParameters: ({ example }) => example ? { left: 2, right: 3 } : { left: 7, right: 8 },
	getSolution: ({ parameters }) => ({ answer: parameters.left + parameters.right }),
	gradeInput: data => getInput('answer', data, 'number') === data.solution?.answer,
})
```

An input exercise specification commonly contains:

- `metadata` includes the practiced `skill` or a more involved skill `setup`.
- `generateParameters({ example, context })` creates the fixed problem parameters. It generally uses randomization and may be synchronous or asynchronous.
- `getSolution({ parameters, inputDependency, staticSolution, context })` builds the solution. Exercises without input dependencies normally use only `parameters`.
- `gradeInput(data)` decides whether the interpreted learner input is correct. Its data includes the raw and interpreted input, current input dependency, and corresponding solution. It may return either a boolean or `{ correct, report? }`, immediately or through a promise.

Only `metadata` and `gradeInput` are required. Omitting `generateParameters` uses an empty object.

The mono builder preserves whether a concrete definition supplies `getSolution`. A frontend can use that distinction when typing its feedback callback.

For callbacks declared outside the builder call, import `MonoExerciseCallbackData` and bind the exercise types once. Use the callback name to select its argument type.

```ts
type CallbackData = MonoExerciseCallbackData<Parameters, Solution>

function getSolution({ parameters }: CallbackData['getSolution']) {
	return { answer: parameters.left + parameters.right }
}
```

Returning a structured result lets grading retain each checked field's verdict without putting it in the exercise state. `InputExerciseReport` is a flat map of field IDs to `FieldGradeReport` entries. Each entry can include a `note` explaining an incorrect verdict or providing a hint for a correct verdict. Use `readFieldGradeReport(report, fieldId)` from `@step-wise/grading` to read an entry from stored data.

`GradingNote<TCode>` represents a note with a code and optional data. Its code type defaults to `string` and can be restricted to a specific union of codes for typed grading and feedback functions.

Fields that grade individual parts, such as selected multiple-choice options, can include `subfields`, a map from the original subfield IDs to their grading reports.

```ts
gradeInput: data => {
	const correct = getInput('answer', data, 'number') === data.solution?.answer
	return { correct, report: { answer: { correct } } }
}
```

A grading result always includes a report. A boolean result or a result with an omitted report gets an empty report. A solo reducer exposes the report directly, and a group reducer collects graded submissions' reports by user ID. Give-up actions bypass grading and omit the report.

`buildMonoExercise` creates both `processSoloAction` and `processGroupActions`. Consumers therefore do not need separate exercise definitions for solo and group use.


## Step exercises

A `StepExercise` first lets the learner answer the complete problem. If the learner gives up, it splits the problem into guided steps:

```ts
import {buildStepExercise, createStepExerciseMetadata, getInput } from '@step-wise/input-exercises'

const multiplication = buildStepExercise({
	metadata: {
		...createStepExerciseMetadata(['multiply-ones', 'multiply-tens']),
		skill: 'multiplication',
	},
	generateParameters: () => ({ left: 12, right: 3 }),
	getSolution: ({ parameters: { left, right } }) => ({ answer: left * right }),
	gradeInput: (data, step) => {
		const answer = getInput('answer', data, 'number')
		switch (step) {
			case 1: return answer === 6
			case 2: return answer === 30
			default: return answer === data.solution?.answer
		}
	},
})
```

Steps are numbered from `1`. The unsplit main problem uses step `0`. `getCurrentStep(state)` returns this number.

`createStepExerciseMetadata(steps)` stores the step structure and combines its defined skills into a skill setup. A step may be `undefined` when it does not have a separately tracked skill.


## Substeps

A step can contain an array of substeps:

```ts
const metadata = createStepExerciseMetadata(['expand-brackets', ['combine-like-terms', 'simplify-coefficients']])
```

A substep array must contain at least two entries; otherwise it should be an ordinary step. Substeps are numbered from `1`. For the main problem and ordinary steps, `substep` is `0`:

```ts
gradeInput: (data, step, substep) => {
	if (step === 0) return checkCompleteProblem(data)
	if (step === 1) return checkExpansion(data)
	if (substep === 1) return checkLikeTerms(data)
	return checkCoefficients(data)
}
```

One input may solve one or more substeps if `gradeInput` accepts that same input for them. Attempts are stored per step, not separately for every substep.

A submission report contains only the entries produced by its checks. The reducer combines reports from substeps using `mergeGradingReports` from `@step-wise/grading`, which throws on duplicate keys within a submission. Across submissions, `getAccumulatedReport` keeps the latest entry for each field.


## Custom value types

An exercise can opt into domain-specific behavior through its optional `valueTypes` registry. Each value type may provide input interpretation, parameter serialization, equality, or any combination of those capabilities.

```ts
import { gradeFields } from '@step-wise/grading'

const exercise = buildMonoExercise<{ expression: Expression }, { answer: Expression }>({
	metadata: { skill: 'algebra' },
	valueTypes: mathematicsValueTypes,
	generateParameters: () => ({ expression: createExpression() }),
	getSolution: ({ parameters }) => ({ answer: parameters.expression }),
	gradeInput: data => gradeFields(data, {
		answer: (input, expected) => ({ correct: data.areValuesEqual('Expression', input, expected) }),
	}),
})
```

The builders combine the supplied registry with the fundamental Integer and MultipleChoice value types, validate it, and capture its adapters privately. The built exercise exposes `valueOperations` with `serialize`, `deserialize`, `interpretInput`, `toInputValue`, and `areValuesEqual`; consumers never need the registry or its adapters. Generated parameters and submitted actions use the same captured operations internally. An omitted registry therefore still provides Integer and MultipleChoice interpretation and equality without exercise-level configuration.

Use `combineValueTypes` from [@step-wise/value-types](https://www.npmjs.com/package/@step-wise/value-types) when an exercise needs more than one domain. Duplicate type names and incomplete adapters throw instead of being silently overwritten.


## Raw and interpreted input

Input actions contain serializable raw input values. Their object shape is exported by `@step-wise/input-interpretation` as `InputValueMap`, with input-field identifiers mapped to `InputValue` objects. Before `gradeInput` runs, the package interprets those values into their domain values. Its argument contains both forms:

```ts
gradeInput: ({ rawInput, input, parameters, solution, metadata }) => {
	// rawInput: values suitable for storage and transport
	// input: interpreted numbers, quantities, expressions, and other domain values
	return input.answer === solution?.answer
}
```

Because every exercise defines different fields, interpreted input is initially typed as a record of unknown values. `getInput` retrieves one field, checks its runtime type, and returns the corresponding TypeScript type:

```ts
const count = getInput('count', data, 'number')
const name = getInput('name', data, 'string')
const quantity = getInput('quantity', data, Quantity)
```

Use `getInputs` when several fields share a type or need a matching list of types:

```ts
const [left, right] = getInputs(['left', 'right'], data, 'number')
const [count, quantity] = getInputs(['count', 'quantity'], data, ['number', Quantity])
```

Both helpers throw when a field is missing or has an unexpected type. Interpretation itself is provided by [@step-wise/input-interpretation](https://www.npmjs.com/package/@step-wise/input-interpretation).


## Defining a solution

`getSolution` is optional. If it is absent, `data.solution` is `undefined`, and `gradeInput` can compare the interpreted input directly with the parameters:

```ts
gradeInput: ({ input, parameters }) => input.answer === parameters.left + parameters.right
```

Most exercises derive their complete solution directly from the parameters:

```ts
getSolution: ({ parameters }) => ({
	answer: parameters.left + parameters.right,
})
```

The framework always calls `getSolution` with one object containing `parameters`, `inputDependency`, `staticSolution`, and `context`. Ordinary exercises can destructure only the fields they use. This keeps simple definitions short while giving input-dependent exercises access to the complete lifecycle.


## Solutions that depend on earlier input

Sometimes the appropriate solution depends on how the learner approached the problem. Such exercises can maintain an input dependency in their state:

```ts
updateInputDependency: ({ previousInputDependency, input }) =>
	input.solveFor === undefined ? previousInputDependency : input.solveFor as 'left' | 'right',

getStaticSolution: ({ parameters }) => ({
	total: parameters.left + parameters.right,
}),

getSolution: ({ parameters, inputDependency, staticSolution }) => {
	if (inputDependency === 'left') return { left: staticSolution.total! - parameters.right }
	return { right: staticSolution.total! - parameters.left }
},
```

The lifecycle consists of three optional callbacks. The input dependency initially is `undefined`:

- `getStaticSolution({ parameters, context })` calculates a reusable, input-independent partial solution.
- `updateInputDependency({ parameters, previousInputDependency, staticSolution, input, step })` updates the dependency from the input submitted for the current step. The unsplit main problem uses step `0`.
- `getSolution({ parameters, inputDependency, staticSolution, context })` calculates the dynamic portion of the solution. The framework merges this over the static portion.

All three callbacks may be synchronous or asynchronous. The runtime definition checks enforce these relationships:

- `getStaticSolution` requires `updateInputDependency`.
- `updateInputDependency` requires `getSolution`.

If no updater exists, the resolution helper preserves the previous dependency. Returning `undefined` removes the dependency from state. If no static generator exists, the package supplies `{}` as the static solution. Static fields are automatically included in the final solution; dynamic fields with the same names override them. The builder stores dependencies through the exercise's generic serialization operation, so they may contain registered domain values while persisted exercise state remains plain data. Group mode stores a separate dependency for each participant. An input action may include `adoptUserHistory`, identifying the participant whose work it continues. The reducer then starts from that participant's previous input dependency and stores the updated dependency for the submitting participant. Accumulated input follows these references backward, so chained branches are reconstructed without copying earlier actions.

The package exports focused helpers for consumers implementing the lifecycle:

- `resolveUpdatedInputDependency(definition, data)`
- `resolveStaticSolution(definition, parameters, context)`
- `resolveSolution(definition, parameters, inputDependency, staticSolution, context)`

The solution resolution helpers return promises. Consumers that need to preserve synchronous calculation can use `computeStaticSolution` and `computeSolution` with the same arguments. These return the solution directly when the underlying callback is synchronous, or a promise when it is asynchronous.


## Execution context

Input exercises support the typed execution context defined by `@step-wise/exercise-definition`. Add the context as the final generic argument of `MonoExerciseSpec`, `StepExerciseSpec`, `buildMonoExercise`, or `buildStepExercise`. Its type defaults to `undefined`.

The same context is passed through the complete author-facing lifecycle:

- `generateParameters({ example, context })`
- `getStaticSolution({ parameters, context })`
- `updateInputDependency({ ..., context })`
- `getSolution({ parameters, inputDependency, staticSolution, context })`
- `gradeInput({ ..., context })`

For example, an exercise can depend on a platform-provided database interface without depending on a browser or server implementation:

```ts
type Context = {
	moduleId: string
	database: Database
}

const exercise = buildMonoExercise<Parameters, Solution, InputDependency, Context>({
	metadata: { skill: 'query-data' },
	generateParameters: async ({ context }) => ({
		table: await context.database.createTable(),
	}),
	gradeInput: async ({ input, context }) => {
		return context.database.checkQuery(input.query)
	},
})
```

Context remains transient: builders forward it but never serialize it into parameters, state, reports, or history.


## Looking up previous input

The history helpers accept either solo or group exercise instances:

- `getLastInputEvent(instance, userId?, options?)` returns the matching history event, its index, the narrowed input action, and the matched user ID in group mode.
- `getLastRawInput(instance, userId?, options?)` returns stored input values.
- `getLastInput(exercise, instance, userId?, options?)` returns interpreted values using the exercise's value types.
- `getAccumulatedRawInput(instance, userId?, options?)` combines partial input actions, with later values replacing earlier values for repeated fields.
- `getAccumulatedInput(exercise, instance, userId?, options?)` provides the interpreted version of that combined input.
- `getAccumulatedReport(instance, userId?, options?)` combines reports from the corresponding resolved input actions in the same way.
- `hasPreviousInput(instance, userId?)` reports whether an input exists.
- `getStepInputEvents(instance, userId?, options?)` returns the input events with their step numbers in chronological order, following adopted group histories. It supports reconstructing partial submissions and matching them with their original reports.
- `getLastRawInputAtStep`, `getLastInputAtStep(exercise, instance, step, userId?, options?)`, and `hasPreviousInputAtStep` provide the corresponding operations for one step.

For group histories, `userId` is required. By default, lookups may return input from a pending group event. Pass `{ resolvedOnly: true }` to ignore pending actions. The accumulated helpers also accept `throughEventIndex` to reconstruct input at an earlier point in the history:

```ts
const input = getAccumulatedInput(exercise, instance, userId, { resolvedOnly: true, throughEventIndex: 4 })
```


## TypeScript types

The main author-facing types are:

- `MonoExerciseSpec` and `MonoExercise` for single-stage exercises.
- `StepExerciseSpec` and `StepExercise` for guided exercises. `StepExerciseCallbackData` provides the argument types for separately declared authoring functions.
- `InputExerciseParameters`, `InputExerciseInput`, and `InputExerciseSolution` for exercise-specific data.
- `GradeInputData` for the object supplied to `gradeInput`, including context and the exercise-bound `areValuesEqual` operation.
- `ValueTypes` for optional domain capabilities on an exercise specification, and `InputExerciseValueOperations` for the operations exposed by a built exercise.
- `GetSolution`, `GetSolutionData`, `GetStaticSolution`, `GetStaticSolutionData`, and `UpdateInputDependency` for solution generation.
- `StepExerciseSteps`, `StepExerciseState`, and `StepExerciseMetadata` for step structures.
- `InputExerciseAction` for stored learner actions and `InputValueMap` from `@step-wise/input-interpretation` for their raw input.

Use `isInputExerciseAction`, `isInputExerciseInstance`, `isMonoExerciseState`, `isMonoExerciseHistory`, `isStepExerciseState`, and `isStepExerciseHistory` to validate unknown stored data and narrow it to the corresponding TypeScript types. `isInputExerciseInstance` accepts enriched API events and user-action records as long as they contain valid input-exercise actions, making it suitable for generic instances returned by application hooks.

Prefer supplying concrete parameter and solution types to the builders. This gives `generateParameters`, the solution callbacks, and `gradeInput` a shared inferred contract.
