import { type Expression, expressionChecks, expressionComparisons, serializeExpression } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

export const powerRequirements = {
	noPowers: { code: 'hasPower', test: answer => !expressionChecks.hasPower(answer) },
	noNegativeExponents: {
		code: 'hasNegativeExponent',
		test: answer => {
			const power = answer.find(part => part.isPower() && part.exponent.isMinus())
			return power ? { expression: serializeExpression(power) } : true
		},
	},
	noProductsInPowerBases: { code: 'hasProductWithinPowerBase', test: answer => !expressionChecks.hasProductWithinPowerBase(answer) },
	noPowersInPowerBases: { code: 'hasPowerWithinPowerBase', test: answer => !expressionChecks.hasPowerWithinPowerBase(answer) },
	noUnexpandedPowerBases: { code: 'hasUnexpandedPowerBase', test: answer => !expressionChecks.hasProductWithinPowerBase(answer) && !expressionChecks.hasPowerWithinPowerBase(answer) },
	noSumsInPowerBases: { code: 'hasSumWithinPowerBase', test: answer => !expressionChecks.hasSumWithinPowerBase(answer) },
	mergedPowers: { code: 'unsimplifiedPowerMerging', test: answer => expressionComparisons.areEqualExceptOrder(answer.flatten(['combineLikeFactors']), answer) },
} as const satisfies Record<string, GradingRequirement<Expression>>
