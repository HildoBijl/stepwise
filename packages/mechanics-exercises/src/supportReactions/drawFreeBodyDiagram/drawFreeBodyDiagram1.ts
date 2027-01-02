import { randomBoolean, randomInteger } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { type Load, createForce, createMoment } from '@step-wise/engineering-mechanics'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

const { buildStepExercise } = mechanicsExerciseBuilders.freeBodyDiagram

// Metadata.
const metadata = {
	skill: 'drawFreeBodyDiagram',
	...createStepExerciseMetadata(['schematizeSupport', 'schematizeSupport', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const distances = [
		randomBoolean() ? 0 : randomInteger(2, 4),
		randomInteger(4, 8),
		randomBoolean() ? 0 : randomInteger(2, 4),
	]
	const support1 = randomInteger(0, 3)
	const supportTypes = [support1, randomInteger(0, 3, { exclude: [support1] })]
	const loadPositionIndex = randomInteger(distances[0] === 0 ? 1 : 0, distances[2] === 0 ? 1 : 2)
	const loadProperties = {
		isForce: randomBoolean(),
		isPositiveDirection: randomBoolean(),
		position: [0, distances[0] + randomInteger(2, distances[1] - 2), distances[0] + distances[1] + distances[2]][loadPositionIndex],
	}
	return { distances, supportTypes, loadProperties }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { distances, supportTypes, loadProperties } = parameters
	const left = Vector.zero
	const A = left.add(new Vector(distances[0], 0))
	const B = A.add(new Vector(distances[1], 0))
	const right = B.add(new Vector(distances[2], 0))
	const points = [left, A, B, right]
	const isAEnd = left.equals(A)
	const isBEnd = right.equals(B)

	const loadPositionIndex = loadProperties.position === 0 ? 0 : loadProperties.position === right.x ? 2 : 1
	const loadPoint = new Vector(loadProperties.position, 0)
	if (loadPositionIndex === 1) points.splice(2, 0, loadPoint)
	const externalLoad = loadProperties.isForce
		? createForce({ position: loadPoint, angle: loadProperties.isPositiveDirection ? Math.PI / 2 : -Math.PI / 2 })
		: createMoment({ position: loadPoint, clockwise: loadProperties.isPositiveDirection, openingDirection: loadPositionIndex === 0 ? 0 : Math.PI })

	const loadsLeft = getReactionLoads(supportTypes[0], A, isAEnd, true)
	const loadsRight = getReactionLoads(supportTypes[1], B, isBEnd, !isBEnd)
	const loads = [...loadsLeft, ...loadsRight, externalLoad]
	return { ...parameters, left, A, B, right, points, isAEnd, isBEnd, loadPositionIndex, loadPoint, externalLoad, loadsLeft, loadsRight, loads }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { loadsLeft: (answer, expected) => gradeFreeBodyDiagram(answer, expected, { reactionLoads: 'all' }) })
		case 2: return gradeFields(data, { loadsRight: (answer, expected) => gradeFreeBodyDiagram(answer, expected, { reactionLoads: 'all' }) })
		default: return gradeFields(data, { loads: (answer, expected) => gradeFreeBodyDiagram(answer, expected, { reactionLoads: expected.slice(0, -1).map((_, index) => index) }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })

function getReactionLoads(supportType: number, point = Vector.zero, rotated = false, toRight = true): Load[] {
	const horizontal = createForce({ position: point, angle: toRight ? 0 : Math.PI })
	const vertical = createForce({ position: point, angle: -Math.PI / 2 })
	const moment = createMoment({ position: point, clockwise: toRight, openingDirection: toRight ? 0 : Math.PI })
	switch (supportType) {
		case 0: return [horizontal, vertical, moment]
		case 1: return [horizontal, vertical]
		case 2: return [rotated ? horizontal : vertical, moment]
		case 3: return [rotated ? horizontal : vertical]
		default: throw new Error(`Invalid support type: ${supportType}.`)
	}
}
