import { randomInteger } from '@step-wise/js-utils'
import { buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

export default buildMonoExercise<{ a: number, b: number }, { ans: number }>({
	metadata: {
		skill: 'multiplication',
	},

	generateParameters({ example }) {
		return {
			a: randomInteger(2, example ? 6 : 10),
			b: randomInteger(2, example ? 6 : 10),
		}
	},

	getSolution({ parameters: { a, b } }) {
		return { ans: a * b }
	},

	gradeInput(data) {
		return gradeFields(data, { ans: gradeInteger })
	},
})
