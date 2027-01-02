# The Step-Wise front-end exercise system

The app renders exercises through [exercise-manager](../../../../../packages/exercise-manager/README.md). Practice as a guest, examples, and the developer playground run in memory. Signed-in and group practice use the existing server queries and mutations. Teacher inspection supplies a saved attempt and the selected history index.

An exercise renderer lives in its skill's `frontend/src/ui/modules/content/**/exercises/` directory, named after the exercise ID with a `.tsx` extension. Export its registered React component as `exerciseComponent`. The loader pairs it with the shared exercise definition and provides the skill's translation scope, the exercise context, and the virtual keyboard. A missing registered component is reported as an error. [enterInteger](../../modules/content/demo/inputs/enterInteger/exercises/enterInteger.tsx) shows how to use [input-exercise-components](../../../../../packages/input-exercise-components/README.md).

The exercise registration wrapper provides `ExerciseOptionsProvider` with `teacherMode` enabled for admins, teachers in the current course, and sessions running in test mode. Input exercise components use this option to offer **Insert solution** in editable solo attempts. The wrapper enables `strictChecks` in development builds to catch grading note codes that lack feedback messages. Production builds use general correctness feedback in such cases.

Domain-specific builders in this folder include the corresponding mathematics, physics or mechanics feedback types for mono and step exercises. Grade fields with the matching grading package in the exercise definition.

In each skill catalog, `practice/shared/feedback` holds hints reused across exercises, and `practice/shared/problem` holds shared prompts, labels, and answer choices. Use `<FeedbackTranslation shared>` for shared feedback and `<SharedProblemTranslation>` for shared problem content. Exercise-specific feedback uses `practice/<exerciseId>/feedback`.
