import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

const metadata = {
	skill: 'calculateEntropyChange',
	...createStepExerciseMetadata(['calculateWithTemperature', 'solveLinearEquation', 'solveLinearEquation', undefined]),
	comparisons: {
		Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
		Tw: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } },
		Tc: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } },
	},
}

export function generateParameters() {
	const Qo = getRandomQuantity({ min: 2, max: 10, significantDigits: 2, unit: 'kJ' })
	const Two = getRandomQuantity({ min: 500, max: 1000, decimals: -2, unit: 'degC' }).setDecimals(0)
	const Tco = getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'degC' })
	return { Qo, Two, Tco }
}

export function getSolution({ Qo, Two, Tco }: ReturnType<typeof generateParameters>) {
	const Q = Qo.simplify()
	const Tw = Two.simplify()
	const Tc = Tco.simplify()
	const Qw = Q.multiply(-1)
	const Qc = Q
	const dSw = Qw.divide(Tw)
	const dSc = Qc.divide(Tc)
	const dS = dSw.add(dSc)
	return { Q, Tw, Tc, Qw, Qc, dSw, dSc, dS }
}

export default buildStepExercise({
	metadata,
	generateParameters: () => generateParameters(),
	getSolution: ({ parameters }) => getSolution(parameters),
	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading(['Tw', 'Tc'])
			case 2: return unavailableGrading('dSc')
			case 3: return unavailableGrading('dSw')
			default: return unavailableGrading('dS')
		}
	},
})
