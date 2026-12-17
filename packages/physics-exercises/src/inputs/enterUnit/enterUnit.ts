import { sample } from '@step-wise/js-utils'
import { Unit } from '@step-wise/physics-core'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

export default buildMonoExercise({
	metadata: {
		skill: 'enterUnit',
		comparisons: {
			ans: { target: 'unchanged' },
		},
	},

	generateParameters() {
		return {
			unit: sample([
				new Unit('degC'),
				new Unit('mum'),
				new Unit('Ohm'),
				new Unit('kg * m / s^2'),
				new Unit('N / mm^2'),
				new Unit('kJ / kg * K'),
				new Unit('m^3 / kg * s^2'),
			]),
		}
	},

	getSolution({ parameters: { unit } }) {
		return { ans: unit }
	},

	gradeInput(data) {
		return unavailableGrading('ans')
	},
})
