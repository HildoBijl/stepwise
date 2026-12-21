import type { RequirementCode } from '../../grading/index.ts'

import { formRequirements, noVariable } from './form.ts'
import { fractionRequirements, noVariableInDenominator } from './fractions.ts'
import { powerRequirements } from './powers.ts'
import { changedFrom } from './rewriting.ts'
import { simplificationRequirements, simplifiedWith } from './simplification.ts'

export const expressionRequirements = {
	...formRequirements,
	...fractionRequirements,
	...powerRequirements,
	...simplificationRequirements,
	noVariable,
	noVariableInDenominator,
	changedFrom,
	simplifiedWith,
}

export type ExpressionRequirementCode = RequirementCode<typeof expressionRequirements[keyof typeof expressionRequirements]>
