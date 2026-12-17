import { sample } from '@step-wise/js-utils'
import { c, g, R, e, k, G } from '@step-wise/physics-data'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

const constants = { c, g, R, e, k, G }
type ConstantName = keyof typeof constants
const exampleConstantNames: ConstantName[] = ['c', 'g', 'R']
const constantNames: ConstantName[] = ['c', 'g', 'R', 'e', 'k', 'G']

export default buildMonoExercise({
	metadata: {
		skill: 'lookUpConstant',
		comparisons: {
			ans: {
				value: { relativeTolerance: 0.0001 },
			},
		},
	},

	generateParameters({ example }) {
		return { constant: sample(example ? exampleConstantNames : constantNames) }
	},

	getSolution({ parameters: { constant } }) {
		return { ans: constants[constant] }
	},

	checkInput(data) {
		return unavailableGrading('ans')
	},
})
