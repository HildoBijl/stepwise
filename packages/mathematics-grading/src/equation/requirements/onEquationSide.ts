import { type Equation, type EquationSideName, type Expression, equationSideNames } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

// Apply an expression requirement to one or all sides of an equation. On failure, not the side that fails.
export function onEquationSide<TCode extends string>(requirement: GradingRequirement<Expression, TCode>, side?: EquationSideName): GradingRequirement<Equation, TCode> {
	return {
		code: requirement.code,
		test: (answer, expected) => {
			for (const name of side === undefined ? equationSideNames : [side]) {
				const result = requirement.test(answer[name], expected[name])
				if (result !== true) return { ...(result === false ? {} : result), side: name }
			}
			return true
		},
	}
}
