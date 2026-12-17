import { interpolateTable, interpolateTableInput } from '@step-wise/interpolation'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

export default buildStepExercise({
	metadata: {
		skill: 'analyseAirco',
		...createStepExerciseMetadata(['readMollierDiagram', 'readMollierDiagram', 'readMollierDiagram', undefined]),
		comparisons: {
			Quantity: { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } },
			T3: { value: { absoluteTolerance: 1, significantDigitTolerance: 1 } },
		},
	},

	generateParameters() {
		let { T1, startRH, T4, endRH } = getCycle()
		T1 = T1.setDecimals(0).roundToPrecision().setDecimals(0)
		T4 = T4.setDecimals(0).roundToPrecision().setDecimals(0)
		startRH = startRH.setUnit('%').setDecimals(0).roundToPrecision()
		endRH = endRH.setUnit('%').setDecimals(0).roundToPrecision()
		return { T1, startRH, T4, endRH }
	},

	getSolution({ parameters: { T1, startRH, T4, endRH } }) {
		startRH = startRH.simplify()
		endRH = endRH.simplify()
		const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
		const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
		const startAH = startRH.multiply(startAHmax).setDecimals(0)
		const endAH = endRH.multiply(endAHmax).setDecimals(0)
		const dAH = startAH.subtract(endAH)
		const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)
		const T3 = interpolateTableInput(endAH, maximumHumidityByTemperature)!.setDecimals(0)
		return { T2, T3, startAH, startAHmax, endAH, endAHmax, dAH }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('startAH')
			case 2: return unavailableGrading('endAH')
			case 3: return unavailableGrading('T3')
			case 4: return unavailableGrading('dAH')
			default: return unavailableGrading(['T3', 'dAH'])
		}
	},
})
