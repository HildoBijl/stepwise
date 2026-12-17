import { randomInteger } from '@step-wise/js-utils'
import { buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

export default buildStepExercise<{ a: number, b: number, c: number }, { order: number, ab: number, ans: number }>({
	metadata: {
		skill: 'summationAndMultiplication',
		...createStepExerciseMetadata([undefined, 'multiplication', 'summation']),
	},

	generateParameters({ example }) {
		return {
			a: randomInteger(2, example ? 6 : 10),
			b: randomInteger(2, example ? 6 : 10),
			c: randomInteger(8, example ? 30 : 100),
		}
	},

	getSolution({ parameters: { a, b, c } }) {
		return {
			order: 1,
			ab: a * b,
			ans: a * b + c,
		}
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return gradeFields(data, { order: (answer, expected) => ({ correct: answer === expected }) })
			case 2: return gradeFields(data, { ab: gradeInteger })
			default: return gradeFields(data, { ans: gradeInteger })
		}
	},
})
