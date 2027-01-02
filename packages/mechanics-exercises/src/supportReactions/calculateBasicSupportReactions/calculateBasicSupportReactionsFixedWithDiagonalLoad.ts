import { degreesToRadians, randomInteger } from '@step-wise/js-utils'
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
	...createStepExerciseMetadata(['drawFreeBodyDiagram', 'calculateForceOrMoment', undefined, 'calculateForceOrMoment']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	return {
		l1: getRandomQuantity({ min: 4, max: 8, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		l2: getRandomQuantity({ min: 2, max: 4, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		P: getRandomQuantity({ min: 2, max: 8, decimals: 0, unit: 'kN' }).setSignificantDigits(2),
		angle: randomInteger(6, 16) * 5,
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getStaticSolution(parameters: ExerciseParameters) {
	const { l1, l2, P, angle } = parameters
	const angleRad = degreesToRadians(angle)
	const A = Vector.zero
	const B = new Vector(l1.number, 0)
	const C = new Vector(l1.number + l2.number, 0)
	const points = { A, B, C }

	const loads = [
		createForce({ position: B, angle: angleRad }),
		createForce({ position: A, angle: Math.PI, applicationPointAt: 'start' }),
		createForce({ position: A, angle: -Math.PI / 2 }),
		createMoment({ position: A, clockwise: false }),
	]
	const loadNameDefinitions: LoadName[] = [
		{ symbol: 'P' },
		{ symbol: 'F', point: 'A', suffix: 'x' },
		{ symbol: 'F', point: 'A', suffix: 'y' },
		{ symbol: 'M', point: 'A' },
	]

	const Px = P.multiply(Math.cos(angleRad))
	const Py = P.multiply(Math.sin(angleRad))
	const FAx = Px
	const FAy = Py
	const MA = Py.multiply(l1)
	return { ...parameters, angleRad, points, loads, externalLoad: loads[0], Px, Py, loadNameDefinitions, loadValues: [P, FAx, FAy, MA] }
}
type StaticSolution = ReturnType<typeof getStaticSolution>
function getSolution({ inputDependency, staticSolution }: GetSolutionData<ExerciseParameters, StaticSolution, boolean[]>) {
	const solution = staticSolution as StaticSolution
	const adjusted = getLoadAdjustedSolution(inputDependency, solution)
	const [, FAx, FAy, MA] = adjusted.loadValues
	return { ...solution, ...adjusted, FAx, FAy, MA }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, boolean[]>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { loads: gradeReactionDiagram })
		case 2: return gradeFields(data, { FAx: gradeReactionQuantity })
		case 3: return gradeFields(data, { FAy: gradeReactionQuantity })
		case 4: return gradeFields(data, { MA: gradeReactionQuantity })
		default: {
			const diagramGrade = gradeFields(data, { loads: gradeReactionDiagram })
			if (!diagramGrade.correct) return diagramGrade
			return combineGrades(diagramGrade, gradeFields(data, { FAx: gradeReactionQuantity, FAy: gradeReactionQuantity, MA: gradeReactionQuantity }))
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
