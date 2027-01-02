import { createStepExerciseComponent } from '@step-wise/input-exercise-components'
import { physicsFeedbackTypes } from '@step-wise/physics-inputs'

// Add the physics feedback types, allowing an exercise to override individual types.
export const createPhysicsStepExerciseComponent: typeof createStepExerciseComponent = (definition, content) => createStepExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...physicsFeedbackTypes, ...content.feedback?.types },
	},
})
