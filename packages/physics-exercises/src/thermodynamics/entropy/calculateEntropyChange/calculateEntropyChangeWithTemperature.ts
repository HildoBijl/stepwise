import { randomInteger, sample } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'calculateEntropyChange',
	...createStepExerciseMetadata(['calculateWithTemperature', 'specificHeats', 'solveLinearEquation']),
	weight: 2,
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const

function generateParameters() {
	const type = randomInteger(0, 2)
	const medium = sample(gases)
	const T1o = getRandomQuantity({ min: 200, max: 400, decimals: -1, unit: 'degC' }).setDecimals(0)
	const T2o = getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'degC' })
	const mo = getRandomQuantity({ min: 100, max: 800, decimals: -1, unit: 'g' }).setDecimals(0)
	return { type, medium, T1o, T2o, mo }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { type, medium, T1o, T2o, mo } = parameters
	const T1 = T1o.simplify()
	const T2 = T2o.simplify()
	const m = mo.simplify()
	const c = type === 0 ? gasProperties[medium].cp : type === 1 ? gasProperties[medium].cv : new Quantity('0 J/kg*K')
	const dS = m.multiply(c).multiply(Math.log(T2.number / T1.number)).setUnit('J/K')
	return { ...parameters, T1, T2, m, c, dS }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }),
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }),
		})
		case 2: return gradeFields(data, { c: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015 } }) })
		default: return gradeFields(data, { dS: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 1 } }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
