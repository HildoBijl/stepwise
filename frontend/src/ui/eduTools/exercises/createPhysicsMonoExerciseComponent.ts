import { createMonoExerciseComponent } from '@step-wise/input-exercise-components'
import { physicsFeedbackTypes } from '@step-wise/physics-inputs'

// Add the physics feedback types, allowing an exercise to override individual types.
export const createPhysicsMonoExerciseComponent: typeof createMonoExerciseComponent = (definition, content) => createMonoExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...physicsFeedbackTypes, ...content.feedback?.types },
	},
})
