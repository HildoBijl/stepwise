import { degreesToRadians, randomInteger } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { type LoadName, type Load, createForce } from '@step-wise/engineering-mechanics'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { combineGrades, gradeFields } from '@step-wise/grading'

import { mechanicsExerciseBuilders, createStepExerciseMetadata } from '#mechanicsExerciseBuilding'

import { getLoadAdjustedSolution, getLoadDirectionDependency, gradeReactionDiagram, gradeReactionQuantity } from './common.ts'

const { buildStepExercise } = mechanicsExerciseBuilders.freeBodyDiagramPhysics

// Metadata.
const metadata = {
	skill: 'calculateBasicSupportReactions',
	...createStepExerciseMetadata(['drawFreeBodyDiagram', 'calculateForceOrMoment', 'calculateForceOrMoment', undefined]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	return {
		l1: getRandomQuantity({ min: 2, max: 7, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		l2: getRandomQuantity({ min: 2, max: 7, decimals: 0, unit: 'm' }).setSignificantDigits(2),
		P: getRandomQuantity({ min: 2, max: 8, decimals: 0, unit: 'kN' }).setSignificantDigits(2),
		angle: randomInteger(4, 14) * 5,
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getStaticSolution(parameters: ExerciseParameters) {
	const { l1, l2, P, angle } = parameters
	const l = l1.add(l2)
	const angleRad = degreesToRadians(angle)
	const A = Vector.zero
	const B = new Vector(l1.number, 0)
	const C = new Vector(l.number, 0)
	const points = { A, B, C }

	const loads: Load[] = [
		createForce({ position: B, angle: Math.PI / 2 }),
		createForce({ position: A, angle: 0 }),
		createForce({ position: A, angle: -Math.PI / 2 }),
		createForce({ position: C, angle: -Math.PI / 2 - angleRad }),
	]
	const loadNameDefinitions: LoadName[] = [
		{ symbol: 'P' },
		{ symbol: 'F', point: 'A', suffix: 'x' },
		{ symbol: 'F', point: 'A', suffix: 'y' },
		{ symbol: 'F', point: 'C' },
	]

	const FCy = P.multiply(l1.number / l.number)
	const FC = FCy.divide(Math.cos(angleRad))
	const FCx = FCy.multiply(Math.tan(angleRad))
	const FAx = FCx
	const FAy = P.subtract(FCy)
	return { ...parameters, points, l, angleRad, loads, externalLoad: loads[0], loadNameDefinitions, loadValues: [P, FAx, FAy, FC] }
}
type StaticSolution = ReturnType<typeof getStaticSolution>
function getSolution({ inputDependency, staticSolution }: GetSolutionData<ExerciseParameters, StaticSolution, boolean[]>) {
	const solution = staticSolution as StaticSolution
	const adjusted = getLoadAdjustedSolution(inputDependency, solution)
	const [, FAx, FAy, FC] = adjusted.loadValues
	return { ...solution, ...adjusted, FAx, FAy, FC, FCx: FC.multiply(Math.sin(solution.angleRad)), FCy: FC.multiply(Math.cos(solution.angleRad)) }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, boolean[]>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { loads: gradeReactionDiagram })
		case 2: return gradeFields(data, { FC: gradeReactionQuantity })
		case 3: return gradeFields(data, { FAy: gradeReactionQuantity })
		case 4: return gradeFields(data, { FAx: gradeReactionQuantity })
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
