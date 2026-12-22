import { sample, randomInteger } from '@step-wise/js-utils'
import { asEquation, equationComparisons } from '@step-wise/cas'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { equationDiagnostics, equationRequirements, gradeEquation } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'
import { selectRandomVariables } from '#generationTools'

// Metadata.
const metadata = { skill: 'enterEquation' } satisfies MonoExerciseMetadata

// Parameters.
const availableVariableSets = [
	['a', 'b', 'c'],
	['x', 'y', 'z'],
	['p', 'q', 'r'],
] as const
const usedVariables = ['x', 'y', 'z']

function generateParameters() {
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
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { equation } }: GetSolutionData<ExerciseParameters>) {
	return { ans: equation.switchSides() }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeEquation(answer, expected, {
			prerequisites: [equationRequirements.changedFrom(data.parameters.equation, equationComparisons.areExactlyEqual)],
			diagnostics: [equationDiagnostics.equivalence],
		}),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
