import { interpolateTable, interpolateTableInput } from '@step-wise/interpolation'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

export default buildStepExercise({
	metadata: {
		skill: 'analyseAirco',
		...createStepExerciseMetadata(['readMollierDiagram', 'readMollierDiagram', 'readMollierDiagram']),
		comparisons: {
			Quantity: { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } },
			endRH: { value: { absoluteTolerance: 0.04, significantDigitTolerance: 1 } },
		},
	},

	generateParameters() {
		let { T1, T3, T4, startRH } = getCycle()
		T1 = T1.setDecimals(0).roundToPrecision().setDecimals(0)
		T3 = T3.setDecimals(0).roundToPrecision().setDecimals(0)
		T4 = T4.setDecimals(0).roundToPrecision().setDecimals(0)
		startRH = startRH.setUnit('%').setDecimals(0).roundToPrecision()
		return { T1, T3, T4, startRH }
	},

	getSolution({ parameters: { T1, T3, T4, startRH } }) {
		startRH = startRH.simplify()
		const startAHmax = interpolateTable(T1, maximumHumidityByTemperature)!.setSignificantDigits(2)
		const startAH = startRH.multiply(startAHmax)
		const endAH = interpolateTable(T3, maximumHumidityByTemperature)!.setSignificantDigits(2)
		const endAHmax = interpolateTable(T4, maximumHumidityByTemperature)!.setSignificantDigits(2)
		const endRH = endAH.divide(endAHmax).setUnit('')
		const T2 = interpolateTableInput(startAH, maximumHumidityByTemperature)!.setDecimals(0)
		return { T2, startAH, startAHmax, endRH, endAH, endAHmax }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('startAH')
			case 2: return unavailableGrading('endAH')
			default: return unavailableGrading('endRH')
		}
	},
})
