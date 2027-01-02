import { randomBoolean } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { type LoadName, createForce, createMoment } from '@step-wise/engineering-mechanics'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { combineGrades, gradeFields } from '@step-wise/grading'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

import { getLoadAdjustedSolution, getLoadDirectionDependency, gradeReactionDiagram, gradeReactionQuantity } from './common.ts'

const { buildStepExercise } = mechanicsExerciseBuilders.freeBodyDiagramPhysics

// Metadata.
const metadata = {
	skill: 'calculateBasicSupportReactions',
	...createStepExerciseMetadata(['drawFreeBodyDiagram', undefined, 'calculateForceOrMoment', 'calculateForceOrMoment']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	return {
		l1: getRandomQuantity({ min: 2, max: 5, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		l2: getRandomQuantity({ min: 2, max: 5, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		l3: getRandomQuantity({ min: 2, max: 5, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		M: getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'kN*m' }).setSignificantDigits(2),
		clockwise: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getStaticSolution(parameters: ExerciseParameters) {
	const { l1, l2, l3, M, clockwise } = parameters
	const l = l1.add(l2)
	const A = Vector.zero
	const C = new Vector(l.number, -l3.number)
	const B = A.interpolate(C, l1.number / l.number)
	const points = { A, B, C }
	const Bx = new Vector(B.x, A.y)
	const Cx = new Vector(C.x, A.y)
	const angle = Math.atan2(l3.number, l.number)

	const loads = [
		createMoment({ position: B, clockwise, openingDirection: angle }),
		createForce({ position: A, angle: 0 }),
		createForce({ position: A, angle: (clockwise ? 1 : -1) * Math.PI / 2 }),
		createForce({ position: C, angle: (clockwise ? -1 : 1) * Math.PI / 2 }),
	]
	const loadNameDefinitions: LoadName[] = [
		{ symbol: 'M' },
		{ symbol: 'F', point: 'A', suffix: 'x' },
		{ symbol: 'F', point: 'A', suffix: 'y' },
		{ symbol: 'F', point: 'C' },
	]

	const loadValues = [M, new Quantity('0 kN'), M.divide(l), M.divide(l)]
	return { ...parameters, points, l, Bx, Cx, angle, loads, externalLoad: loads[0], loadNameDefinitions, loadValues }
}
type StaticSolution = ReturnType<typeof getStaticSolution>
function getSolution({ inputDependency, staticSolution }: GetSolutionData<ExerciseParameters, StaticSolution, boolean[]>) {
	const solution = staticSolution as StaticSolution
	const adjusted = getLoadAdjustedSolution(inputDependency, solution)
	const [, FAx, FAy, FC] = adjusted.loadValues
	return { ...solution, ...adjusted, FAx, FAy, FC }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, boolean[]>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { loads: gradeReactionDiagram })
		case 2: return gradeFields(data, { FAx: gradeReactionQuantity })
		case 3: return gradeFields(data, { FC: gradeReactionQuantity })
		case 4: return gradeFields(data, { FAy: gradeReactionQuantity })
		default: {
			const diagramGrade = gradeFields(data, { loads: gradeReactionDiagram })
			if (!diagramGrade.correct) return diagramGrade
			return combineGrades(diagramGrade, gradeFields(data, { FAx: gradeReactionQuantity, FAy: gradeReactionQuantity, FC: gradeReactionQuantity }))
		}
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution, boolean[]>({
	metadata,
	generateParameters,
	getStaticSolution: ({ parameters }) => getStaticSolution(parameters),
	updateInputDependency: ({ previousInputDependency, staticSolution, input }) => input.loads === undefined ? previousInputDependency : getLoadDirectionDependency(input, staticSolution),
	getSolution,
	gradeInput,
})
