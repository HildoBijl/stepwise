import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { gradeEnergyQuantity } from '../../grading.ts'

import { getCycle } from '../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'analyseGasTurbine',
	...createStepExerciseMetadata(['calculateOpenCycle', 'useIsentropicEfficiency', 'createOpenCycleEnergyOverview', ['calculateWithEfficiency', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
const { k, cp } = gasProperties.air
function generateParameters() {
	let { p1, T1, p2, T3, etai: etaio, P: Po } = getCycle()
	p1 = p1.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	p2 = p2.setDecimals(0).roundToPrecision().setMinimumSignificantDigits(2)
	T1 = T1.setDecimals(0).roundToPrecision()
	T3 = T3.setDecimals(-1).roundToPrecision().setDecimals(0)
	etaio = etaio.setUnit('%').setDecimals(0).roundToPrecision()
	Po = Po.setSignificantDigits(2).roundToPrecision()
	return { p1, p2, T1, T3, etaio, Po }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, T1, p2, T3, etaio, Po } = parameters
	const etai = etaio.simplify()
	const P = Po.simplify()
	const p3 = p2
	const p4 = p1
	const factor = Math.pow(p2.number / p1.number, 1 - 1 / k.number)
	const T2p = T1.multiply(factor).setDecimals(0)
	const T2 = T1.add(T2p.subtract(T1).divide(etai)).setDecimals(0)
	const T4p = T3.divide(factor).setDecimals(0)
	const T4 = T3.add(T4p.subtract(T3).multiply(etai)).setDecimals(0)
	const q12 = new Quantity('0 J/kg')
	const wt12 = cp.multiply(T1.subtract(T2)).setUnit('J/kg')
	const q23 = cp.multiply(T3.subtract(T2)).setUnit('J/kg')
	const wt23 = new Quantity('0 J/kg')
	const q34 = new Quantity('0 J/kg')
	const wt34 = cp.multiply(T3.subtract(T4)).setUnit('J/kg')
	const q41 = cp.multiply(T1.subtract(T4)).setUnit('J/kg')
	const wt41 = new Quantity('0 J/kg')
	const wn = wt12.add(wt23).add(wt34).add(wt41)
	const qin = q23
	const eta = wn.divide(qin).setUnit('')
	const mdot = P.divide(wn).setUnit('kg/s')
	return { ...parameters, k, cp, p1, T1, p2, T2, T2p, p3, T3, p4, T4, T4p, etai, q12, wt12, q23, wt23, q34, wt34, q41, wt41, wn, qin, eta, mdot, P }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			T2p: gradeCalculatedQuantity,
			p3: gradeCalculatedQuantity,
			T3: gradeCalculatedQuantity,
			p4: gradeCalculatedQuantity,
			T4p: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, { T2: gradeCalculatedQuantity, T4: gradeCalculatedQuantity })
		case 3: return gradeFields(data, {
			q12: gradeCalculatedQuantity,
			wt12: gradeCalculatedQuantity,
			q23: gradeCalculatedQuantity,
			wt23: gradeCalculatedQuantity,
			q34: gradeCalculatedQuantity,
			wt34: gradeCalculatedQuantity,
			q41: gradeCalculatedQuantity,
			wt41: gradeCalculatedQuantity,
		})
		case 4:
			switch (substep) {
				case 1: return gradeFields(data, { eta: gradeEnergyQuantity })
				case 2: return gradeFields(data, { mdot: gradeCalculatedQuantity })
			}
		default: return gradeFields(data, { eta: gradeEnergyQuantity, mdot: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
