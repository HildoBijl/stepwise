# @step-wise/exercise-bundling

Organize exercise definitions into named collections and bundle the exercises and examples belonging to a skill.

Exercise behavior itself is defined by [@step-wise/exercise-definition](https://www.npmjs.com/package/@step-wise/exercise-definition). This package adds collections, random selection and instance generation.


## Installation

```bash
npm install @step-wise/exercise-bundling
```


## Quick start

An `ExerciseCollection` maps stable exercise IDs to exercise definitions:

```ts
import type { Exercise } from '@step-wise/exercise-definition'
import type { ExerciseCollection } from '@step-wise/exercise-bundling'

type AdditionParameters = { left: number, right: number }
type AdditionAction = { type: 'answer', answer: number }
type AdditionState = { done: boolean }

const additionExercise = {
	metadata: {},
	generateParameters: () => ({ left: 2, right: 3 }),
	getInitialState: () => ({ done: false }),
	processSoloAction: ({ action, parameters }) => ({
		state: { done: action.answer === parameters.left + parameters.right },
	}),
} satisfies Exercise<{}, AdditionAction, AdditionState, AdditionParameters>

const exercises = {
	addition: additionExercise,
} satisfies ExerciseCollection
```

The collection key is the exercise ID. IDs must be non-empty and may not start or end with whitespace. Their casing is preserved and comparisons are case-sensitive.


## Skill exercise bundles

A `SkillExerciseBundle` contains the regular exercises and examples associated with one skill:

```ts
import type { SkillExerciseBundle } from '@step-wise/exercise-bundling'

const skillExercises = {
	exercises: {
		addition: additionExercise,
	},
	examples: {
		addition: additionExercise,
	},
} satisfies SkillExerciseBundle
```

Both collections may be empty. An exercise may also appear in both collections.


## Using the same exercises as examples

Use `withSameExamples` when every exercise can also serve as an example:

```ts
import { withSameExamples } from '@step-wise/exercise-bundling'

const skillExercises = withSameExamples({
	addition: additionExercise,
})
```

This is equivalent to:

```ts
const exercises = { addition: additionExercise }

const skillExercises = {
	exercises,
	examples: exercises,
}
```


## Validation

Use `isExerciseCollection(value)` when reading a collection from an unknown boundary:

```ts
import { isExerciseCollection } from '@step-wise/exercise-bundling'

if (!isExerciseCollection(value)) throw new TypeError('Expected an exercise collection.')
```

The guard checks that:

- The collection is a plain object.
- Every ID is non-empty and has no leading or trailing whitespace.
- Every value satisfies the exercise format from `@step-wise/exercise-definition`.

An empty object is a valid exercise collection. Use `isEmptyExerciseCollection(collection)` when the caller requires at least one exercise:

```ts
import { isEmptyExerciseCollection } from '@step-wise/exercise-bundling'

isEmptyExerciseCollection({}) // true
isEmptyExerciseCollection(undefined) // true
isEmptyExerciseCollection({ addition: additionExercise }) // false
```


## Generating random exercises

Use `generateRandomExerciseInstance` when no learner-specific skill data is available:

```ts
import { type ExerciseCollection, generateRandomExerciseInstance } from '@step-wise/exercise-bundling'

const exercises = {
	addition: {
		metadata: { weight: 2 },
		generateParameters: () => ({ left: 2, right: 3 }),
		getInitialState: () => ({ done: false }),
		processSoloAction: ({ action, parameters }) => ({
			state: { done: action.answer === parameters.left + parameters.right },
		}),
	},
} satisfies ExerciseCollection

const instance = await generateRandomExerciseInstance(exercises, 'solo')
```

The result contains everything needed to start the exercise:

```ts
{
	exerciseId: 'addition',
	exerciseVersion: 1,
	mode: 'solo',
	parameters: { left: 2, right: 3 },
	initialState: { done: false },
	history: [],
}
```


## Random selection

`selectRandomExercise` returns an exercise ID without generating parameters:

```ts
import { selectRandomExercise } from '@step-wise/exercise-bundling'

const exerciseId = selectRandomExercise(exercises, 'solo')
```

Only exercises supporting the requested mode participate. A solo-only exercise cannot be selected for group mode, while an exercise implementing both reducers is eligible for both modes.

Selection is random but respects `metadata.weight`. An exercise with weight `2` is twice as likely to be selected as an otherwise equivalent exercise with weight `1`. A weight of `0` excludes an exercise. The default weight is `1`.

To select and immediately instantiate an exercise, use:

```ts
const instance = await generateRandomExerciseInstance(
	exercises,
	'group',
	false,
	context,
)
```

The optional third argument is the `example` flag passed to the selected exercise's parameter generator. It defaults to `false`. A fourth argument supplies the transient exercise context to parameter and initial-state generation. It defaults to `undefined` and is not stored in the resulting instance. Instance generation is asynchronous because both parameter generators and initial-state functions may be asynchronous.


If an exercise has already been selected, use `createExerciseInstance(exerciseId, exercise, mode, example?, context?)` to generate its parameters, initial state and empty history directly.


## TypeScript types

The package exports the following types for collection and bundle declarations:

- `ExerciseId` is the string identifier used as an exercise collection key.
- `ExerciseCollection` is a `Record<ExerciseId, AnyExercise>`.
- `ExerciseInstance` extends `BaseExerciseInstance` with the selected `exerciseId` and `exerciseVersion`. Its mode determines the history type.
- `SkillExerciseBundle<T>` contains `exercises` and `examples`, both of type `T`. Its generic parameter defaults to `ExerciseCollection`.

Use `satisfies ExerciseCollection` for standalone collections and `satisfies SkillExerciseBundle` for complete skill exports. This validates their structure without discarding the concrete exercise IDs and exercise types inferred by TypeScript.
