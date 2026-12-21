import { createMonoExerciseComponent } from '@step-wise/input-exercise-components'
import { mathematicsFeedbackTypes } from '@step-wise/mathematics-inputs'

// Add the mathematics feedback types, allowing an exercise to override individual types.
export const createMathematicsMonoExerciseComponent: typeof createMonoExerciseComponent = (definition, content) => createMonoExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...mathematicsFeedbackTypes, ...content.feedback?.types },
	},
})
