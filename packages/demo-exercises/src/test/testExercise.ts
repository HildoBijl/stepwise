import { randomInteger } from '@step-wise/js-utils'
import { buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

export default buildMonoExercise<{ x: number }, { ans: number }>({
	metadata: {
		skill: 'test',
	},

	generateParameters() {
		return { x: randomInteger(-100, 100) }
	},

	getSolution({ parameters: { x } }) {
		return { ans: x }
	},

	gradeInput(data) {
		return gradeFields(data, { ans: gradeInteger })
	},
})
