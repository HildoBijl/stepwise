import { randomSubset, fromKeys } from '@step-wise/js-utils'
import { type Expression, type ExpressionLike, asExpression } from '@step-wise/cas'

export function selectRandomVariables<TVariable extends string>(availableVariables: readonly string[], usedVariables: readonly TVariable[]): Record<TVariable, Expression> {
	const chosenVariables = randomSubset(availableVariables, { count: usedVariables.length })
	return fromKeys(usedVariables, (_, index) => asExpression(chosenVariables[index])) as Record<TVariable, Expression>
}

export function selectExpressionParameters<TVariable extends string, TConstant extends string = never>(parameters: Record<string, unknown>, usedVariables: readonly TVariable[], constants: readonly TConstant[] = []): Record<TVariable | TConstant, Expression> {
	const allNames = [...usedVariables, ...constants]
	return fromKeys(allNames, name => asExpression(parameters[name] as ExpressionLike)) as Record<TVariable | TConstant, Expression>
}
