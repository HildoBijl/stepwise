import { degreesToRadians, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { createForce, createMoment, deriveLoadNames, decomposeForceIntoAxisComponents, isForce } from '@step-wise/engineering-mechanics'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

const { buildStepExercise } = mechanicsExerciseBuilders.vectorPhysics

// Metadata.
const metadata = {
	skill: 'calculateForceOrMoment',
	...createStepExerciseMetadata([undefined, undefined, undefined]), // ToDo later: add steps, once they have been implemented.
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const getRandomPoint = () => new Vector(randomInteger(0, 4), randomInteger(0, 4))
		const intersection = getRandomPoint()
		const lowerBound = Math.max(-intersection.x, -intersection.y)
		const upperBound = Math.min(4 - intersection.x, 4 - intersection.y)
		if (lowerBound === 0 && upperBound === 0) continue
		const shift = randomInteger(lowerBound, upperBound, { exclude: [0] })
		const points = [
			new Vector(randomInteger(0, 4, { exclude: [intersection.x] }), intersection.y),
			new Vector(intersection.x, randomInteger(0, 4, { exclude: [intersection.y] })),
			new Vector(intersection.x + shift, intersection.y + shift),
			getRandomPoint(),
		]
		const angle = randomInteger(5, 13) * 5
		const up = randomBoolean()
		const right = randomBoolean()
		const MD = getRandomQuantity({ min: 3, max: 18, significantDigits: 2, unit: 'kN*m' })
		if (points.some((point, index) => points.some((otherPoint, otherIndex) => index < otherIndex && point.equals(otherPoint)))) continue
		if (intersection.equals(points[0])) continue
		return { points, angle, up, right, MD }
	}
	throw new Error('Failed to generate valid calculate-force-or-moment parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { points, angle, up, right, MD } = parameters
	const [A, B, C, D] = points
	const angleRad = degreesToRadians(angle)
	const method = 4

	const intersection = new Vector(B.x, C.y + B.x - C.x)
	const rA = A.x - intersection.x
	const rAy = new Quantity(`${Math.abs(rA)} m`).setSignificantDigits(2)
	const FAy = MD.divide(rAy)
	const FA = FAy.divide(Math.cos(angleRad))
	const clockwise = (rA > 0) === up

	const loads = [
		createForce({ position: A, angle: (up ? -1 : 1) * Math.PI / 2 + (up === right ? 1 : -1) * angleRad }),
		createForce({ position: B, angle: Math.PI / 2 }),
		createForce({ position: C, angle: -3 * Math.PI / 4 }),
		createMoment({ position: D, clockwise }),
	]
	const namedPoints = points.map((position, index) => ({ name: ['A', 'B', 'C', 'D'][index], position }))
	const loadNames = deriveLoadNames(loads, namedPoints)
	const decomposedLoads = loads.flatMap((load, index) => index === 0 && isForce(load) ? decomposeForceIntoAxisComponents(load) : load)
	const decomposedLoadNames = deriveLoadNames(decomposedLoads, namedPoints)

	return { ...parameters, A, B, C, D, angleRad, method, loads, loadNames, decomposedLoads, decomposedLoadNames, intersection, clockwise, rA, rAy, FAy, FA }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeQuantityValue(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { method: gradeMultipleChoice })
		case 2: return gradeFields(data, { FAy: gradeQuantityValue })
		default: return gradeFields(data, { FA: gradeQuantityValue })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
