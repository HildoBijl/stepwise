import { randomInteger } from '@step-wise/js-utils'
import { buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

export default buildStepExercise<{ a: number, b: number, c: number, d: number }, { order: number, ab: number, cd: number, ans: number }>({
	metadata: {
		skill: 'summationAndMultiplication',
		...createStepExerciseMetadata([undefined, ['multiplication', 'multiplication'], 'summation']),
		weight: 2, // This exercise has more variation so can count as two separate copies of this exercise.
	},

	generateParameters({ example }) {
		return {
			a: randomInteger(2, example ? 6 : 10),
			b: randomInteger(2, example ? 6 : 10),
			c: randomInteger(2, example ? 6 : 10),
			d: randomInteger(2, example ? 6 : 10),
		}
	},

	getSolution({ parameters: { a, b, c, d } }) {
		const order = 1
		const ab = a * b
		const cd = c * d
		const ans = ab + cd
		return { order, ab, cd, ans }
	},

	gradeInput(data, step, substep) {
		switch (step) {
			case 1: return gradeFields(data, { order: (answer, expected) => ({ correct: answer === expected }) })
			case 2:
				switch (substep) {
					case 1: return gradeFields(data, { ab: gradeInteger })
					case 2: return gradeFields(data, { cd: gradeInteger })
				}
			default: return gradeFields(data, { ans: gradeInteger })
		}
	},
})
