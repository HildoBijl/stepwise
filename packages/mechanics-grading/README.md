# @step-wise/mechanics-grading

Report-based grading of engineering mechanics input exercises.


## Free-body diagrams

Use `gradeFreeBodyDiagram` to compare a submitted list of loads to the expected list. The report contains the overall verdict, a note when a requirement fails, and verdicts indexed by the submitted loads. These indices can be used to color individual arrows.

```ts
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

const report = gradeFreeBodyDiagram(answer, solution, {
	force: { direction: 'equal' },
	moment: { direction: 'equal' },
	namedPoints: [{ name: 'A', position: [0, 0] }],
})
```

By default, grading uses the free-body diagram comparison settings from `@step-wise/engineering-mechanics`. Forces must have the expected application point and be parallel to the expected force. Moment directions, arrow attachment ends and moment opening directions can be restricted with comparison options.

`comparisonForLoad(load, index)` can override comparison settings for each solution load, such as requiring the exact direction of an applied force while accepting either direction of a reaction force. Loads are matched one-to-one. Forces with unrestricted directions (`direction: 'ignore'`) at the same expected application point must have non-parallel directions. `namedPoints` supplies names for missing-load hints.

For support-reaction exercises, use `reactionLoads: 'all'` or specify the indices of the reaction loads in the expected list. For example, `reactionLoads: [1, 2]` identifies the second and third loads as reactions and the remaining loads as applied loads. Grading automatically requires a single reaction force to be parallel to the expected force, accepts independent directions for pairs of reaction forces at the same point, and ignores reaction moment directions. Applied load directions must match exactly. Explicit `force`, `moment`, and `comparisonForLoad` settings override these defaults.

Combine field reports using `gradeFields` from `@step-wise/exercise-grading`. The matching feedback types are provided by `@step-wise/mechanics-inputs`.


## Verification

Run `npm run build --workspace=@step-wise/mechanics-grading` and `npm run test:packages -- packages/mechanics-grading`.
