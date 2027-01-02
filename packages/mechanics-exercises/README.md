# @step-wise/mechanics-exercises

Engineering-mechanics exercise definitions used by Step-Wise.


## Installation

```bash
npm install @step-wise/mechanics-exercises
```


## Exercise registry

The package exports its complete registry as `exercises`:

```ts
import { exercises } from '@step-wise/mechanics-exercises'

const equilibriumExercises = exercises.equilibrium
const supportReactionExercises = exercises.supportReactions
```

The registry structure follows the mechanics section of the Step-Wise skill tree. Each skill-level entry is a bundle containing its examples and regular exercises.

Application code should normally retrieve exercise definitions by skill ID through [@step-wise/exercises](https://www.npmjs.com/package/@step-wise/exercises).


## Load-name variables

`loadNameToVariable` converts an engineering-mechanics load name into the corresponding CAS expression:

```ts
import { loadNameToVariable } from '@step-wise/mechanics-exercises'

loadNameToVariable({ symbol: 'F', point: 'A', suffix: 'x' }).toString()
// 'F_(Ax)'
```


## Exercise value types

Mechanics exercise definitions select their adapters through the private `#mechanicsExerciseBuilding` module. Its `mechanicsExerciseBuilders` object provides three configured builder sets:

- `freeBodyDiagram` for FreeBodyDiagram input and equality.
- `freeBodyDiagramPhysics` when the diagram exercise also uses PrecisionNumber, Unit or Quantity values.
- `vectorPhysics` when Vector parameters and physics values are needed without FreeBodyDiagram input.

Each builder set exposes the usual builder names and applies its registry before the exercise reducers capture their adapters. The module also exports `createExerciseBuilders` for future combinations.

`freeBodyDiagramDemo` is a local MonoExercise definition used on the frontend test page to demonstrate report-based grading with `@step-wise/mechanics-grading`. It is separate from the skill registry.

The free-body diagram registry comes from `@step-wise/mechanics-value-types`. The private `#mechanicsValueTypes` module provides `Vector` serialization and combines the mechanics, physics, and mathematics registries for exercises that use several types.

Use `combineValueTypes` to assemble an unusual combination; duplicate discriminators are rejected.

General package tools are collected behind the exact `#mechanicsTools` private import. The public package entry point reexports the tools intended for consumers.


## Adding an exercise

Place the definition under its corresponding skill directory and export its bundle through the surrounding index files. The registry path must match the skill's `groupPath` followed by its skill ID.

Use the report-based graders from `@step-wise/mechanics-grading`, `@step-wise/physics-grading` and `@step-wise/fundamental-grading` for diagram, quantity and choice inputs, respectively.

The central tests in `@step-wise/exercises` validate the registry and generate parameters, initial states and optional solutions for every exported mechanics exercise.
