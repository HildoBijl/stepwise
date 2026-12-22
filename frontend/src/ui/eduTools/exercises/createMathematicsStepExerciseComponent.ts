import { createStepExerciseComponent } from '@step-wise/input-exercise-components'
import { mathematicsFeedbackTypes } from '@step-wise/mathematics-inputs'

// Add the mathematics feedback types, allowing an exercise to override individual types.
export const createMathematicsStepExerciseComponent: typeof createStepExerciseComponent = (definition, content) => createStepExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...mathematicsFeedbackTypes, ...content.feedback?.types },
	},
})
