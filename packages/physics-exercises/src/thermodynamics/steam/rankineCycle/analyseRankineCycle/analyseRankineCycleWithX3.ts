import { randomInteger } from '@step-wise/js-utils'
import { interpolateTableOutputs } from '@step-wise/interpolation'
import { type Quantity } from '@step-wise/physics-core'
import { saturatedSteamPropertiesByPressure, superheatedSteamProperties } from '@step-wise/physics-data'
import { type GetSolutionData, type StepExerciseMetadata, type StepExerciseCallbackData } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { getCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'analyseRankineCycle',
	...createStepExerciseMetadata(['createRankineCycleOverview', 'useVaporFraction', ['useIsentropicEfficiency', 'calculateWithEfficiency', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	let { pc, pe, T2, x3, mdot, P } = getCycle()
	pc = pc.setSignificantDigits(2).roundToPrecision()
	pe = pe.setDecimals(0).roundToPrecision()
	T2 = T2.setDecimals(0).roundToPrecision()
	x3 = x3.setSignificantDigits(2).roundToPrecision().setSignificantDigits(3)
	const type = randomInteger(1, 2)
	if (type === 1) {
		mdot = mdot.setSignificantDigits(2).roundToPrecision()
		return { type, pc, pe, T2, x3, mdot }
	}
	P = P.setSignificantDigits(2).roundToPrecision()
	return { type, pc, pe, T2, x3, P }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { type, pc, pe, T2, x3 } = parameters
	let { mdot, P } = parameters
	const saturatedProperties = interpolateTableOutputs(pc, saturatedSteamPropertiesByPressure)
	const hx0 = saturatedProperties.enthalpyLiquid!
	const hx1 = saturatedProperties.enthalpyVapor!
	const sx0 = saturatedProperties.entropyLiquid!
	const sx1 = saturatedProperties.entropyVapor!
	const h1 = hx0
	const s1 = sx0
	const h4 = h1
	const s4 = s1

	const superheatedProperties = interpolateTableOutputs([pe, T2], superheatedSteamProperties)
	const h2 = superheatedProperties.enthalpy!
	const s2 = superheatedProperties.entropy!
	const s3p = s2
	const x3p = s3p.subtract(sx0).divide(sx1.subtract(sx0)).setUnit('')
	const h3p = hx0.add(x3p.multiply(hx1.subtract(hx0)))
	const h3 = hx0.add(x3.multiply(hx1.subtract(hx0)))
	const etai = h2.subtract(h3).divide(h2.subtract(h3p)).setUnit('')
	const wt = h2.subtract(h3)
	const q = h2.subtract(h1)
	const eta = wt.divide(q).setUnit('')

	if (type === 1) P = mdot!.multiply(wt).setUnit('MW')
	else mdot = P!.divide(wt).setUnit('kg/s')
	return { ...parameters, hx0, hx1, sx0, sx1, h1, s1, h2, s2, h3p, s3p, x3p, h3, h4, s4, etai, wt, q, eta, mdot: mdot!, P: P! }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeQuantityValue(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } })
}
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	const toCheck = data.parameters.type === 1 ? 'P' : 'mdot'
	switch (step) {
		case 1: return gradeFields(data, { h1: gradeQuantityValue, h2: gradeQuantityValue, h3p: gradeQuantityValue, h4: gradeQuantityValue })
		case 2: return gradeFields(data, { h3: gradeQuantityValue })
		case 3:
			switch (substep) {
				case 1: return gradeFields(data, { etai: gradeQuantityValue })
				case 2: return gradeFields(data, { eta: gradeQuantityValue })
				case 3: return gradeFields(data, { ...(toCheck === 'P' ? { P: gradeQuantityValue } : { mdot: gradeQuantityValue }) })
			}
		default: return gradeFields(data, { etai: gradeQuantityValue, eta: gradeQuantityValue, ...(toCheck === 'P' ? { P: gradeQuantityValue } : { mdot: gradeQuantityValue }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
