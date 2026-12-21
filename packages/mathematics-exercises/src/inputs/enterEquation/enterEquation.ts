import { sample, randomInteger } from '@step-wise/js-utils'
import { type Equation, asEquation, equationComparisons } from '@step-wise/cas'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { equationDiagnostics, equationRequirements, gradeEquation } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'
import { selectRandomVariables } from '#generationTools'

// Metadata.
const metadata = { skill: 'enterEquation' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { equation: Equation }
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

// Solution.
type ExerciseSolution = { ans: Equation }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { equation } }: CallbackData['getSolution']) {
	return { ans: equation.switchSides() }
}

// Grading.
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
