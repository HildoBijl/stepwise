import type { createMonoExerciseComponent } from '@step-wise/input-exercise-components'
import { mechanicsFeedbackTypes } from '@step-wise/mechanics-inputs'

import { createPhysicsMonoExerciseComponent } from './createPhysicsMonoExerciseComponent'

// Mechanics exercises can also contain physics fields.
export const createMechanicsMonoExerciseComponent: typeof createMonoExerciseComponent = (definition, content) => createPhysicsMonoExerciseComponent(definition, {
	...content,
	feedback: {
		...content.feedback,
		types: { ...mechanicsFeedbackTypes, ...content.feedback?.types },
	},
})
