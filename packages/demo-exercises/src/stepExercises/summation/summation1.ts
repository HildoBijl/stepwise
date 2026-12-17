import { randomInteger } from '@step-wise/js-utils'
import { buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

export default buildMonoExercise<{ a: number, b: number }, { ans: number }>({
	metadata: {
		skill: 'summation',
	},

	generateParameters({ example }) {
		return {
			a: randomInteger(8, example ? 30 : 100),
			b: randomInteger(8, example ? 30 : 100),
		}
	},

	getSolution({ parameters: { a, b } }) {
		return { ans: a + b }
	},

	gradeInput(data) {
		return gradeFields(data, { ans: gradeInteger })
	},
})
