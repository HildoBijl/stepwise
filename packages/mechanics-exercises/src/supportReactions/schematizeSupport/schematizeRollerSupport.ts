import { degreesToRadians, randomInteger } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { Vector } from '@step-wise/geometry'
import { compareLoadLists, createForce, createMoment, isLoad } from '@step-wise/engineering-mechanics'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

const { buildStepExercise } = mechanicsExerciseBuilders.freeBodyDiagram

export default buildStepExercise({
	metadata: {
		skill: 'schematizeSupport',
		...createStepExerciseMetadata([undefined, undefined, undefined, undefined]),
		comparisons: { loads: compareSupportLoads },
	},

	generateParameters() {
		return {
			wallRotation: randomInteger(0, 11) * 30,
			beamRotation: randomInteger(-1, 1) * 30,
		}
	},

	getSolution({ parameters }) {
		const { wallRotation, beamRotation } = parameters
		const A = Vector.zero
		return {
			...parameters,
			points: [A],
			loads: [
				createForce({ position: A, angle: degreesToRadians(wallRotation) }),
				createMoment({ position: A, clockwise: true, openingDirection: degreesToRadians(wallRotation + beamRotation) }),
			],
			forcePerpendicular: 0,
			forceParallel: 3,
			moment: 0,
		}
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('forcePerpendicular')
			case 2: return unavailableGrading('forceParallel')
			case 3: return unavailableGrading('moment')
			default: return unavailableGrading('loads')
		}
	},
})

function compareSupportLoads(input: unknown, solution: unknown): boolean {
	if (!Array.isArray(input) || !input.every(isLoad) || !Array.isArray(solution) || !solution.every(isLoad)) return false
	return compareLoadLists(input, solution, {
		force: { direction: 'parallel', applicationPointAt: 'ignore' },
		moment: { direction: 'ignore', openingDirection: 'ignore' },
	}).equal
}
