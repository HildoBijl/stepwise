import { randomInteger } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildMonoExercise, generateMultipleChoiceMapping } from '#physicsExerciseBuilding'

export default buildMonoExercise({
	metadata: {
		skill: 'recognizeProcessTypes',
	},

	generateParameters() {
		const numChoices = 5
		const type = randomInteger(0, numChoices - 1)
		return {
			type,
			mapping: generateMultipleChoiceMapping({ numChoices, pick: 4, include: type, randomOrder: true }),
		}
	},

	getSolution({ parameters: { type } }) {
		return { ans: type }
	},

	gradeInput(data) {
		return unavailableGrading('ans')
	},
})
