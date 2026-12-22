# @step-wise/exercise-manager

Render exercises from `@step-wise/exercise-definition` in React. The application supplies a collection of exercise registrations for the current skill or module. Each registration pairs an exercise ID with its definition and React component. The session finds the component by the attempt's exercise ID and gives it the current state, history, and controls.

```tsx
const exercises = [
	{ exerciseId: 'counter', definition: counter, component: Counter },
	{ exerciseId: 'quiz', definition: quiz, component: Quiz },
]
```

Give each registration a unique ID within the collection. A renderer receives the typed `ExerciseView` as props. Its descendants can read the same view through `useExercise()`. Provide matching type arguments when reading exercise-specific data through the hook.

Use `ExerciseOptionsProvider` to configure general rendering options such as teacher tools and strict development checks. Its descendants read the options through `useExerciseOptions()`, independently of the exercise view. Both options default to `false`.

```tsx
<ExerciseOptionsProvider teacherMode={isTeacher} strictChecks={isDevelopment}>
	<LocalExerciseSession exercises={exercises} context={undefined} mode="practice" />
</ExerciseOptionsProvider>
```


## Local practice, demos, and examples

```tsx
<LocalExerciseSession
	key={skillId}
	exercises={exercises}
	context={undefined}
	mode="practice"
	fallback={loadingNote}
/>
```

The session uses random instance generation from `@step-wise/exercise-bundling` to create an in-memory solo attempt with empty history. `controls.submitAction(action)` runs the definition's solo reducer and records its state and optional report. `controls.startNewExercise()` selects and generates another attempt. Supply `exerciseId` to always regenerate the same exercise, such as in a developer playground. Key the session by skill or module when navigating between collections.

Set `mode` to `practice` for guest practice, `demo` for a sandbox, or `example` to pass `example: true` to parameter generation. The supplied `context` is available to the renderer and the local definition's generation and reducer functions.

Set `allowStateOverrides` on a local session to expose `controls.overrideState(state)`. This creates a fresh attempt with the supplied initial state, the same generated parameters, an empty history and a new attempt ID. Subsequent submissions run through the regular reducer. This control is useful for navigating example exercises and for developer demos. Supply `retainHistory` in the optional second argument to preserve the current attempt ID and that many events, then append a local state override checkpoint. Supplying an `action` in the same options submits it from the overridden state in one operation. These checkpoints are local to the session and are never passed to an exercise reducer.


## Connected practice

```tsx
<ConnectedExerciseSession
	exercises={exercises}
	context={undefined}
	attempt={currentAttempt}
	fallback={loadingNote}
	onSubmitAction={async ({ attempt, action, signal }) => {
		const updatedAttempt = await submitToServer(attempt.id, attempt.eventIndex, action, signal)
		signal.throwIfAborted()
		setCurrentAttempt(updatedAttempt)
	}}
	onStartNewExercise={async ({ signal }) => {
		const newAttempt = await startOnServer(skillId, signal)
		signal.throwIfAborted()
		setCurrentAttempt(newAttempt)
	}}
/>
```

The application loads the attempt and applies server responses. Pass `undefined` while loading and `null` after confirming there is no attempt. With registrations and an `onStartNewExercise` callback, an empty session requests an initial attempt. A supplied attempt renders immediately. Keep its ID stable across snapshot updates and change it for a new attempt.

Each provided callback exposes the corresponding control to the exercise. For group practice, pass the learner's ID as `participantId` so the exercise can select that learner's work. Group attempts can also supply `onCancelAction` and `onResolveEvent`. Callbacks receive the current snapshot, including any application-specific fields such as an event index. They should await their work and check the abort signal before applying a response. Replacing the attempt or unmounting the session aborts outstanding work.

The optional `group` prop carries the participant roster and the application's `canResolveEvent` flag. Exercise renderers can use this data to show group status and offer resolution when the application is ready. The connected app remains responsible for authorization and enforcing group rules.


## Inspection

```tsx
<ExerciseInspection
	exercises={exercises}
	context={undefined}
	attempt={selectedAttempt}
	historyIndex={selectedHistoryIndex}
/>
```

The exercise gets `mode: 'inspection'` and no mutation controls. Pass a zero-based history index to show history through that event, `-1` for the initial state, or omit it for the latest state. The exercise can use `attempt.history.length - 1` to determine the last visible event index. The page owns attempt and submission selection, including labels, button layout, and which events to show in its navigation.

For group inspection, pass the selected student's ID as `participantId` to display that student's work.


## Status and presentation

An interactive session allows one operation at a time. Controls resolve to `true` on success and `false` when blocked, aborted, or failed. Renderers can use `pendingOperation` to disable controls and `operationError` to show a failure while keeping the attempt visible.

The application supplies any loading or unavailable content via `fallback` and `renderUnavailable`. An initial start failure reaches the application's error boundary unless it supplies `renderStartError(error, retry)`. Exercise components can use the application's existing translation providers.
