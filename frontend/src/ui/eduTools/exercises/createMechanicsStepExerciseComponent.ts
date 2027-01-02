import type { createStepExerciseComponent } from '@step-wise/input-exercise-components'
import { mechanicsFeedbackTypes } from '@step-wise/mechanics-inputs'

import { createPhysicsStepExerciseComponent } from './createPhysicsStepExerciseComponent'

// Mechanics exercises can also contain physics fields.
export const createMechanicsStepExerciseComponent: typeof createStepExerciseComponent = (definition, content) => createPhysicsStepExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...mechanicsFeedbackTypes, ...content.feedback?.types },
	},
})
