import { sample } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { gasProperties } from '@step-wise/physics-data'

import { buildMonoExercise } from '#physicsExerciseBuilding'

const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const

export default buildMonoExercise({
	metadata: {
		skill: 'specificHeatRatio',
		comparisons: {
			Quantity: { value: { relativeTolerance: 0.015 } },
		},
	},

	generateParameters() {
		return { medium: sample(media) }
	},

	getSolution({ parameters: { medium } }) {
		return { k: gasProperties[medium].k }
	},

	gradeInput(data) {
		return unavailableGrading('k')
	},
})
