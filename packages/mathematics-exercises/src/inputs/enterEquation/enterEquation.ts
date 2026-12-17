import { sample, randomInteger } from '@step-wise/js-utils'
import { type Equation, asEquation, equationComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'
import { selectRandomVariables } from '#generationTools'

const availableVariableSets = [
	['a', 'b', 'c'],
	['x', 'y', 'z'],
	['p', 'q', 'r'],
] as const
const usedVariables = ['x', 'y', 'z']

export default buildMonoExercise({
	metadata: {
		skill: 'enterEquation',
		comparisons: { ans: (input: Equation, correct: Equation) => !equationComparisons.areExactlyEqual(input, correct.switchSides()) && equationComparisons.areEquivalent(input, correct.switchSides()) },
	},

	generateParameters() {
		const variableSet = sample(availableVariableSets)
		const variables = selectRandomVariables(variableSet, usedVariables)
		return {
			equation: sample([
				asEquation(`x^${randomInteger(2, 4)}+y^${randomInteger(2, 4)}=z^${randomInteger(2, 4)}`),
				asEquation(`(${randomInteger(-12, 12, { exclude: [0, 1] })}x+${randomInteger(-12, 12, { exclude: [0, 1] })}y)/(${randomInteger(-12, 12, { exclude: [0] })}z)=1`),
				asEquation(`x^y-${randomInteger(1, 8)}=z`),
				asEquation(`(x+${randomInteger(-12, 12, { exclude: [0] })})(y+${randomInteger(-12, 12, { exclude: [0] })})(z+${randomInteger(-12, 12, { exclude: [0] })})=1`),
			]).combine().substitute(variables),
		}
	},

	getSolution({ parameters: { equation } }) {
		return { ans: equation.switchSides() }
	},

	gradeInput(data) {
		return unavailableGrading('ans')
	},
})
